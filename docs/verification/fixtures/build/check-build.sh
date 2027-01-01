#!/bin/sh
# Проверка кат Docker про сборку: sh check-build.sh <ката>
#   ката и её папка: df2 и df13 — notes, df8 — private, df14 — zlib, df18 и df6 — project
#   твой Dockerfile лежит в папке каты, у df18 и df6 — в project/deploy
# Собирает в копии папки, твои файлы не меняет. Контейнеры и копию убирает за собой, образ katabuild-check:<ката> остаётся.
set -u
export BUILDX_NO_DEFAULT_ATTESTATIONS=1

kata=${1:-}
image=katabuild-check:$kata
mark=$(date +%s)-$$ # попадает в копии файлов, чтобы слои прошлого запуска не помогали
proxy=katabuild-proxy
failed=0
tmp=

ok() { printf '  ✓ %s\n' "$1"; }
no() { printf '  ✗ %s\n' "$1"; failed=$((failed + 1)); }
stop_here() { printf '  ✗ %s\n' "$1"; exit 1; }

cleanup() {
  docker rm -f "$proxy" >/dev/null 2>&1
  if [ -n "$tmp" ]; then rm -r "$tmp"; fi
}
trap cleanup EXIT

work_in() { # work_in <папка каты> <путь Dockerfile в ней>
  if [ ! -f "$1/$2" ]; then stop_here "нет файла $1/$2"; fi
  tmp=$(mktemp -d); cp -R "$1/." "$tmp/"; file=$2
}

run_build() { # run_build [аргументы docker build]: журнал сборки — в $log
  log=$(cd "$tmp" && docker build --progress=plain -f "$file" "$@" . 2>&1)
}

build() {
  run_build -t "$image" "$@" || { printf '%s\n' "$log" | grep -v '^#[0-9]* \(DONE\|CACHED\)' | tail -12; stop_here "образ не собрался"; }
}

step() { # step <что ищем>: строка шага с такой командой
  printf '%s\n' "$log" | grep -E '^#[0-9]+ \[' | grep -E "$1" | head -1
}

cached() { # cached <что ищем>: шаг взят из кэша
  printf '%s\n' "$log" | grep -qx "$(step "$1" | cut -d' ' -f1) CACHED"
}

downloads() { printf '%s\n' "$log" | grep -c 'go: downloading'; }

folder() { # folder <переменная Go> <папка по умолчанию>: другая, если её задаёт Dockerfile
  found=$(sed -n "s/.*[[:space:]]$1[= ]\"\{0,1\}\([^ \"]*\).*/\1/p" "$tmp/$file" | tail -1); printf '%s' "${found:-$2}"
}

mounted() { # mounted <что ищем> <папка>: к шагу подключён кэш сборщика на эту папку
  for mount in $(step "$1" | grep -oE -- '--mount=[^ ]+'); do
    case ",${mount#--mount=}," in *,type=cache,*) case ",${mount#--mount=}," in *,target="$2",* | *,target="$2"/,* | *,dst="$2",* | *,destination="$2",*) return 0 ;; esac ;; esac
  done
  return 1
}

build_stages() { # имена этапов: первый — тот, в котором собирает Go
  stages=$(sed -n 's/^[Ff][Rr][Oo][Mm] .* [Aa][Ss] \([^ ]*\) *$/\1/p' "$tmp/$file")
  stage=$(sed -n 's/^[Ff][Rr][Oo][Mm] .*golang.* [Aa][Ss] \([^ ]*\) *$/\1/p' "$tmp/$file" | head -1)
  if [ -z "$stage" ]; then stop_here "дай этапу сборки имя: FROM golang:… AS build"; fi
}

small() { # small <МБ>
  size=$(($(docker image inspect "$image" --format '{{.Size}}') / 1000000))
  if [ "$size" -lt "$1" ]; then ok "образ $size МБ"; else no "образ $size МБ: в нём остался компилятор или кэш модулей"; fi
}

says() { # says <образ> <что должен напечатать>
  got=$(docker run --rm "$1" 2>&1 | head -1)
  case "$got" in
    "$2"*) ok "контейнер запускается: ${got}" ;;
    *) no "контейнер должен напечатать «$2…», а говорит: ${got}" ;;
  esac
}

fresh_modules() { # что скачала последняя сборка: пусто — ничего лишнего
  if [ "$(downloads)" -gt "$1" ]; then echo "go build качает модули: $(downloads)"; return; fi
  if [ -z "$(step 'go mod download')" ] || mounted 'go mod download' "$modules"; then return; fi
  if ! cached 'go mod download'; then echo "go mod download выполняется заново и качает все модули"; fi
}

if ! docker buildx version >/dev/null 2>&1; then stop_here "нет плагина buildx, а RUN --mount умеет только он: установка — шаг D0 трека"; fi

echo "Ката $kata"
case "$kata" in
  df2)
    work_in notes Dockerfile; modules=$(folder GOMODCACHE /go/pkg/mod); packages=$(folder GOCACHE /root/.cache/go-build)
    if [ -d "$tmp/vendor" ]; then rm -r "$tmp/vendor"; fi # осталась от DF13, здесь она ни при чём
    build; ok "образ собрался"; small 20
    printf '\n// %s\n' "$mark" >>"$tmp/main.go"; build
    extra=$(fresh_modules 0); if [ -z "$extra" ]; then ok "после правки main.go ничего не скачивается"; else no "после правки main.go $extra"; fi
    if mounted 'go build' "$packages"; then ok "go build берёт готовые пакеты из кэша"; else no "go build каждый раз компилирует с нуля и зависимости, и стандартную библиотеку"; fi
    printf '\n// %s\nrequire golang.org/x/time v0.13.0\n' "$mark" >>"$tmp/go.mod"
    printf '%s\n' 'golang.org/x/time v0.13.0 h1:eUlYslOIt32DgYD6utsuUeHs4d7AsEYLuIAdg7FlYgI=' 'golang.org/x/time v0.13.0/go.mod h1:eL/Oa2bBBK0TkX57Fyni+NgnyQQN4LitPmob2Hjnqw4=' >>"$tmp/go.sum"
    printf 'package main\n\nimport "golang.org/x/time/rate"\n\nvar limit = rate.Inf\n' >"$tmp/limit.go"; build
    extra=$(fresh_modules 1); if [ -z "$extra" ]; then ok "новая зависимость скачивается одна"; else no "после новой зависимости $extra"; fi ;;
  df13)
    work_in notes Dockerfile
    if [ ! -f "$tmp/vendor/modules.txt" ]; then stop_here "нет папки notes/vendor: go mod vendor"; fi
    sed 's/--mount=type=cache[^ ]*//g' "$tmp/$file" >"$tmp/katabuild.Dockerfile"; file=katabuild.Dockerfile # кэш не должен помогать
    if run_build -t "$image" --network=none --no-cache; then ok "собирается без сети"; small 20
    else no "без сети не собирается: $(printf '%s\n' "$log" | grep -E 'dial tcp|inconsistent vendoring|cannot find' | head -1 | sed 's/^#[0-9]* [0-9.]* //' | cut -c1-150)"; fi ;;
  df8)
    work_in private Dockerfile; build_stages
    token=kata-$mark
    docker rm -f "$proxy" >/dev/null 2>&1
    docker create --name "$proxy" -e TOKEN="$token" -w /proxy golang:1.27-alpine go run proxy.go >/dev/null || stop_here "прокси модулей не создался"
    docker cp -q "$tmp/proxy/proxy.go" "$proxy:/proxy/proxy.go" && docker start "$proxy" >/dev/null || stop_here "прокси модулей не запустился"
    tries=0
    until docker exec "$proxy" wget -q -O /dev/null "http://127.0.0.1:8081/$token/corp.example/greeting/@v/list" 2>/dev/null; do
      tries=$((tries + 1)); if [ "$tries" -gt 60 ]; then docker logs "$proxy" 2>&1 | tail -3; stop_here "прокси модулей не отвечает"; fi; sleep 0.5
    done
    address=http://$(docker inspect "$proxy" --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}'):8081/$token
    secret=$tmp/../$(basename "$tmp").goproxy; printf '%s' "$address" >"$secret"
    run_build -t "$image" --no-cache --secret id=goproxy,src="$secret" --build-arg GOPROXY="$address"; built=$? # смену секрета кэш не замечает
    for stage in $stages; do (cd "$tmp" && docker build -q -f "$file" --target "$stage" -t "$image-$stage" --secret id=goproxy,src="$secret" --build-arg GOPROXY="$address" .) >/dev/null 2>&1; done
    rm "$secret"
    if [ "$built" -ne 0 ]; then printf '%s\n' "$log" | sed "s/$token/<токен>/g" | grep -v '^#[0-9]* \(DONE\|CACHED\)' | tail -8; stop_here "образ не собрался"; fi
    says "$image" "hello, docker"
    for stage in $stages; do
      if docker history --no-trunc --format '{{.CreatedBy}}' "$image-$stage" | grep -q "$token"; then no "токен виден в docker history этапа $stage"; else ok "в docker history этапа $stage токена нет"; fi
      if docker save "$image-$stage" | grep -q "$token"; then no "токен остался в образе этапа $stage: в файле или в переменной"; else ok "в файлах и настройках этапа $stage токена нет"; fi
    done ;;
  df14)
    work_in zlib Dockerfile; build; ok "образ собрался"; small 30; says "$image" "zlib " ;;
  df18)
    work_in project deploy/Dockerfile; build_stages
    git init -q "$tmp"; mkdir -p "$tmp/bin"; echo PASSWORD=x >"$tmp/.env"; echo PASSWORD=x >"$tmp/deploy/prod.env"; echo old >"$tmp/bin/old-build"
    build; ok "образ собирается из корня проекта"; says "$image" api
    (cd "$tmp" && docker build -q -f "$file" --target "$stage" -t "$image-$stage" .) >/dev/null 2>&1
    found=$(docker run --rm --entrypoint find "$image-$stage" / -xdev \( -name .env -o -name prod.env -o -name old-build -o -path '*/.git/HEAD' \) 2>/dev/null)
    for part in .git/HEAD /.env deploy/prod.env bin/old-build; do
      case "$found" in *"$part"*) no "в сборку попадает ${part#/}" ;; *) ok "${part#/} в сборку не попадает" ;; esac
    done ;;
  df6)
    work_in project deploy/Dockerfile
    for code in "$tmp"/cmd/*/*.go; do printf '\n// %s\n' "$mark" >>"$code"; done
    for service in api worker; do
      if ! run_build --target "$service" -t "$image-$service"; then printf '%s\n' "$log" | tail -2; stop_here "цель $service не собралась"; fi
      if [ "$service" = worker ]; then
        if cached 'go build'; then ok "второй сервис берёт готовую сборку первого"; else no "для второго сервиса go build выполняется заново"; fi
      fi
      says "$image-$service" "$service"
      box=$(docker create "$image-$service"); inside=$(docker export "$box" | tar -t | grep -E '(^|/)(api|worker)$' | tr '\n' ' '); docker rm "$box" >/dev/null
      case "$inside" in *' '*' '*) no "в образе $service лежат оба бинаря: $inside" ;; *) ok "в образе $service только свой бинарь" ;; esac
    done ;;
  *)
    echo "какая ката? df2 df13 df8 df14 df18 df6"; exit 2 ;;
esac

if [ "$failed" -eq 0 ]; then echo "Готово: всё сошлось"; else echo "Не сошлось: $failed"; exit 1; fi
