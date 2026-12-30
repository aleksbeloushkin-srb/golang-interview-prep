#!/bin/sh
# Проверка кат Docker: sh check.sh <ката> [файл]
#   каты: df1 df7 df9 df5 df4 df3
#   файл: твой Dockerfile, у df9 — твой .dockerignore; без него берутся ./Dockerfile и ./.dockerignore
# Собирает образ, смотрит в него, запускает контейнер и останавливает. Контейнер и временную папку убирает за собой,
# образ katasvc-check:<ката> остаётся: в него полезно заглянуть.
set -u
# Новый Docker кладёт в образ сведения о сборке с её временем. Без них одинаковая сборка даёт один и тот же ID — его сверяет df9.
export BUILDX_NO_DEFAULT_ATTESTATIONS=1

kata=${1:-}
image=katasvc-check:$kata
box=katasvc-check
port=${PORT:-18080}
failed=0
tmp=

ok() { printf '  ✓ %s\n' "$1"; }
no() { printf '  ✗ %s\n' "$1"; failed=$((failed + 1)); }
stop_here() { printf '  ✗ %s\n' "$1"; exit 1; }

cleanup() {
  docker rm -f "$box" >/dev/null 2>&1
  if [ -n "$tmp" ]; then rm -r "$tmp"; fi
}
trap cleanup EXIT

build() { # build [аргументы docker build]
  log=$(docker build -q -f "$file" -t "$image" "$@" . 2>&1) || { printf '%s\n' "$log" | tail -15; stop_here "образ не собрался"; }
  ok "образ собрался"
}

field() { docker image inspect "$image" --format "$1"; }

small() { # small <МБ>
  size=$(($(field '{{.Size}}') / 1000000))
  if [ "$size" -lt "$1" ]; then ok "образ $size МБ"; else no "образ $size МБ: для одного бинаря это много — в нём остался компилятор или целая система"; fi
}

not_root() {
  case "$(field '{{.Config.User}}')" in
    '' | 0 | 0:* | root | root:*) no "процесс работает от root" ;;
    *) ok "процесс работает не от root" ;;
  esac
}

exec_form() {
  start=$(field '{{json .Config.Entrypoint}}')
  if [ "$start" = null ]; then start=$(field '{{json .Config.Cmd}}'); fi
  case "$start" in
    null) no "нет ни ENTRYPOINT, ни CMD" ;;
    '["/bin/sh","-c"'*) no "сервис запускает строка для оболочки: первым процессом может стать /bin/sh" ;;
    *) ok "сервис запускается в exec-форме" ;;
  esac
}

no_shell() {
  if docker run --rm --entrypoint /bin/sh "$image" -c true >/dev/null 2>&1; then no "в образе есть /bin/sh: взломавшему сервис будет чем пользоваться"; else ok "в образе нет оболочки"; fi
}

get() { curl -fsS -m 5 "http://127.0.0.1:$port$1"; }

start() {
  docker rm -f "$box" >/dev/null 2>&1
  docker run -d --name "$box" -p "127.0.0.1:$port:8080" "$image" >/dev/null || stop_here "контейнер не запустился"
  tries=0
  until get /healthz >/dev/null 2>&1; do
    tries=$((tries + 1))
    if [ "$tries" -gt 50 ]; then docker logs "$box" 2>&1 | tail -5; stop_here "сервис не ответил на /healthz за 10 секунд"; fi
    sleep 0.2
  done
  ok "сервис отвечает на /healthz"
}

from_image() { # что процесс получил от образа: сертификаты, часовые пояса, /tmp, пользователь
  report=$(get /image) || stop_here "сервис не ответил на /image"
  bad=$(printf '%s\n' "$report" | grep '": "' | grep -v '": "ok"' | tr -d '"' | sed 's/^ *//; s/,$//')
  if [ -z "$bad" ]; then ok "сертификаты, часовые пояса, /tmp и пользователь на месте"; return; fi
  while IFS= read -r line; do no "$line"; done <<EOF
$bad
EOF
}

stops() {
  began=$(date +%s)
  docker stop "$box" >/dev/null
  took=$(($(date +%s) - began))
  code=$(docker inspect "$box" --format '{{.State.ExitCode}}')
  if [ "$took" -lt 6 ] && [ "$code" = 0 ] && docker logs "$box" 2>&1 | grep -q 'stopped cleanly'; then ok "остановился сам за $took с, код выхода 0"; return; fi
  no "docker stop занял $took с, код выхода $code (137 — убит SIGKILL): SIGTERM до сервиса не дошёл"
}

dockerfile() { file=${1:-Dockerfile}; if [ ! -f "$file" ]; then stop_here "нет файла $file"; fi; }

echo "Ката $kata"
case "$kata" in
  df1)
    dockerfile "${2:-}"; build; small 20; not_root; exec_form; no_shell; start; from_image; stops ;;
  df7)
    dockerfile "${2:-}"; build --build-arg VERSION=1.4.2; start
    got=$(get /version); if [ "$got" = 1.4.2 ]; then ok "версия из --build-arg попала в бинарь"; else no "сервис называет себя «${got}», а собирали 1.4.2"; fi
    build; start; got=$(get /version); if [ "$got" = dev ]; then ok "без --build-arg версия — dev"; else no "без --build-arg сервис называет себя «${got}», а не dev"; fi ;;
  df9)
    file=${2:-.dockerignore}; if [ ! -f "$file" ]; then stop_here "нет файла $file"; fi
    tmp=$(mktemp -d); mkdir -p "$tmp/.git" "$tmp/bin" "$tmp/deploy"
    cp main.go go.mod "$tmp/"; cp "$file" "$tmp/.dockerignore"
    echo ref >"$tmp/.git/HEAD"; echo old >"$tmp/bin/katasvc"; echo PASSWORD=x >"$tmp/.env"; echo PASSWORD=x >"$tmp/deploy/prod.env"; echo text >"$tmp/README.md"
    printf 'FROM alpine:3.22\nCOPY . /context\nCMD ["find", "/context", "-type", "f"]\n' >"$tmp/probe.Dockerfile"
    probe() { docker build -q -t "$image" -f "$tmp/probe.Dockerfile" "$tmp" 2>/dev/null | tail -1; }
    first=$(probe); if [ -z "$first" ]; then stop_here "контекст не собрался"; fi
    files=$(docker run --rm "$image")
    for part in .git/ bin/ .env deploy/prod.env; do
      if printf '%s\n' "$files" | grep -q "^/context/$part"; then no "в сборку попадает $part"; else ok "$part в сборку не попадает"; fi
    done
    for part in main.go go.mod; do
      if printf '%s\n' "$files" | grep -q "^/context/$part\$"; then ok "$part на месте"; else no "$part не попал в сборку: собирать нечего"; fi
    done
    echo changed >"$tmp/README.md"; echo PASSWORD=y >"$tmp/.env"
    if [ "$(probe)" = "$first" ]; then ok "правка README и .env не сбрасывает кэш COPY . ."; else no "правка README или .env пересобирает всё после COPY . ."; fi ;;
  df5)
    dockerfile "${2:-}"; build
    case "$(field '{{json .Config.Healthcheck}}')" in
      null) stop_here "HEALTHCHECK не задан" ;;
      *'"CMD-SHELL"'*) no "HEALTHCHECK в shell-форме, а /bin/sh в образе нет" ;;
      *) ok "HEALTHCHECK в exec-форме" ;;
    esac
    no_shell; start; tries=0; health=starting
    while [ "$health" = starting ] && [ "$tries" -lt 60 ]; do sleep 1; tries=$((tries + 1)); health=$(docker inspect "$box" --format '{{.State.Health.Status}}'); done
    if [ "$health" = healthy ]; then ok "healthy через $tries с"; else no "состояние $health: $(docker inspect "$box" --format '{{(index .State.Health.Log 0).Output}}' | tr '\n' ' ' | cut -c1-160)"; fi ;;
  df4)
    dockerfile "${2:-}"; build; start; stops ;;
  df3)
    dockerfile "${2:-}"
    if grep -i '^ *FROM ' "$file" | tail -1 | grep -q -i -E 'FROM +scratch( +AS +[^ ]+)? *$'; then ok "финальный этап — scratch"; else no "финальный этап — не scratch"; fi
    build; small 12; no_shell; start; from_image; stops ;;
  *)
    echo "какая ката? df1 df7 df9 df5 df4 df3"; exit 2 ;;
esac

if [ "$failed" -eq 0 ]; then echo "Готово: всё сошлось"; else echo "Не сошлось: $failed"; exit 1; fi
