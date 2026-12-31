#!/bin/sh
# Проверка кат Compose: sh check-compose.sh <ката> [файл]
#   каты: dc1 dc3 dc4 dc5 dc9 dc8
#   файл: твой compose-файл, по умолчанию compose.yaml; сервисы в нём называются postgres, app и migrate
# Поднимает стек отдельным проектом kata-compose, проверяет его и убирает вместе с томами. Чужие проекты не трогает.
set -u

kata=${1:-}
file=${2:-compose.yaml}
extra=
failed=0
override=.check-compose.override.yaml

ok() { printf '  ✓ %s\n' "$1"; }
no() { printf '  ✗ %s\n' "$1"; failed=$((failed + 1)); }
stop_here() { printf '  ✗ %s\n' "$1"; exit 1; }

dc() { docker compose -p kata-compose -f "$file" ${extra:+-f "$extra"} "$@"; }
cleanup() { dc down -v --remove-orphans >/dev/null 2>&1; rm -f "$override"; }

address() {
  where=$(dc port app 8080 2>/dev/null)
  case "$where" in *:*) echo "127.0.0.1:${where##*:}" ;; *) echo "" ;; esac
}
get() { curl -fsS -m 40 "http://$(address)$1" 2>/dev/null; }

up() { dc up -d --build --wait --wait-timeout 90 2>&1; } # вывод нужен, когда не поднялось
must_up() {
  out=$(up) || { printf '%s\n' "$out" | tail -4; dc logs --tail 3 app 2>/dev/null; stop_here "стек не поднялся: up --wait вернул ошибку"; }
  ok "${1:-up --wait дождался всех сервисов}"
  tries=0 # порт на своей машине открывается чуть позже контейнера: в colima его пробрасывает отдельный процесс
  until get /healthz >/dev/null || [ "$tries" -ge 30 ]; do tries=$((tries + 1)); sleep 0.5; done
}

container() { dc ps -aq "$1" 2>/dev/null | head -1; }
state() { docker inspect "$(container "$1")" --format "$2" 2>/dev/null; }

healthy() {
  for service in postgres app; do
    case "$(state "$service" '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}')" in
      healthy) ok "$service здоров" ;;
      none) no "у $service нет healthcheck: up --wait ждёт только запуска, а не готовности" ;;
      *) no "$service нездоров" ;;
    esac
  done
}

calm_start() { # сервис поднялся с первого раза, а не после падений
  if [ "$(state app '{{.RestartCount}}')" = 0 ] && ! dc logs app 2>&1 | grep -q 'connection refused'; then ok "app стартовал с первого раза"; else no "app стартовал раньше, чем база готова: в его логе connection refused"; fi
}

own_port() { # в задании порт открыт только своей машине: «8080:8080» открывает его всей сети
  case "$(dc port app 8080 2>/dev/null)" in
    127.0.0.1:*) ok "порт 8080 открыт только своей машине" ;;
    "" | :0) ;; # не опубликован вовсе: об этом уже сказал /readyz
    *) no "порт 8080 открыт всей сети: в задании он на 127.0.0.1" ;;
  esac
}

ready() { if get /readyz >/dev/null; then ok "/readyz отвечает"; else no "/readyz не отвечает: порт 8080 сервиса app опубликован?"; fi; }

if [ ! -f "$file" ]; then stop_here "нет файла $file"; fi
trap cleanup EXIT
echo "Ката $kata"
dc config -q || stop_here "файл не разбирается"
dc down -v --remove-orphans >/dev/null 2>&1

case "$kata" in
  dc1)
    must_up; healthy; calm_start; ready; own_port ;;
  dc3)
    for try in 1 2 3; do
      out=$(up) || { dc logs --tail 2 app 2>/dev/null; stop_here "попытка $try на чистом томе: app не дождался базы"; }
      dc down -v >/dev/null 2>&1
    done
    ok "три старта подряд на чистом томе — без ошибок"; must_up "и четвёртый"; calm_start ;;
  dc4)
    must_up
    if [ "$(state migrate '{{.State.Status}} {{.State.ExitCode}}')" = "exited 0" ]; then ok "migrate отработал и вышел с кодом 0"; else no "сервис migrate не завершился с кодом 0"; fi
    if [ "$(get /notes)" = '[]' ]; then ok "таблица на месте: /notes отвечает пустым списком"; else no "/notes не отвечает: таблицы нет"; fi
    dc down -v >/dev/null 2>&1
    printf 'services:\n  migrate:\n    command: ["no-such-command"]\n' >"$override"; extra=$override
    if up >/dev/null; then no "миграция упала, а up этого не заметил"; else ok "миграция упала — up вернул ошибку"; fi
    if [ "$(state app '{{.State.Running}}')" = true ]; then no "app работает поверх базы без таблиц"; else ok "app при упавшей миграции не запущен"; fi ;;
  dc5)
    must_up
    target=$(address); answer=$(mktemp)
    curl -s -m 60 -o "$answer" "http://$target/report" & request=$!
    sleep 1; began=$(date +%s); dc stop app >/dev/null 2>&1; took=$(($(date +%s) - began)); wait "$request"; curled=$?
    code=$(state app '{{.State.ExitCode}}')
    if [ "$curled" = 0 ] && grep -q 'report is ready' "$answer"; then ok "отчёт на 15 секунд дошёл до клиента"; else no "отчёт оборвался на полпути (curl: $curled)"; fi
    if [ "$code" = 0 ]; then ok "app остановился сам за $took с"; else no "app остановлен за $took с, код выхода $code (137 — убит SIGKILL)"; fi
    rm -f "$answer" ;;
  dc9)
    must_up
    curl -fsS -m 5 -X POST "http://$(address)/notes?text=remember" >/dev/null || stop_here "заметка не сохранилась"
    dc down >/dev/null 2>&1; must_up "после down и up стек снова на ногах"
    if get /notes | grep -q remember; then ok "заметка пережила down и up"; else no "после down и up заметки нет: данные жили в анонимном томе"; fi
    dc down -v >/dev/null 2>&1; must_up "после down -v — тоже"
    if [ "$(get /notes)" = '[]' ]; then ok "down -v стёр данные вместе с томом"; else no "после down -v данные остались"; fi ;;
  dc8)
    secret=secrets/db_password.txt
    if [ ! -s "$secret" ]; then stop_here "нет файла $secret: положи в него пароль базы"; fi
    word=$(tr -d '\n' <"$secret")
    # короткое слово вроде notes или password есть в файле и само по себе: проверка приняла бы его за пароль
    if [ "${#word}" -lt 12 ]; then stop_here "пароль короче 12 знаков, проверка спутает его с другими словами. Придумай новый: openssl rand -hex 16 >$secret"; fi
    must_up; ready
    for service in postgres app; do
      if docker inspect "$(container "$service")" | grep -q -F -- "$word"; then no "пароль виден в docker inspect у $service"; else ok "в docker inspect у $service пароля нет"; fi
    done
    if dc config | grep -q -F -- "$word"; then no "пароль виден в docker compose config"; else ok "в docker compose config пароля нет"; fi ;;
  *)
    echo "какая ката? dc1 dc3 dc4 dc5 dc9 dc8"; exit 2 ;;
esac

if [ "$failed" -eq 0 ]; then echo "Готово: всё сошлось"; else echo "Не сошлось: $failed"; exit 1; fi
