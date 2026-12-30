#!/bin/sh
# Every reference passes check-compose.sh; every wrong file is rejected for its own reason. Needs Docker with Compose 2.20+;
# takes about six minutes. The work goes in a folder inside the home directory: colima shares nothing else with its machine.
# usage: sh verify.sh
set -u
here=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d "$HOME/.kata-compose.XXXXXX")
cp -R "$here"/app/. "$work"/ && cp "$here"/check-compose.sh "$here"/*.yaml "$here"/wrong/*.yaml "$here"/review/*.yaml "$work"/
mkdir -p "$work/secrets" && printf 'kata-password\n' >"$work/secrets/db_password.txt"
cd "$work" || exit 1
passed=0
failed=0

expect() { # expect <kata> <file> <text of the verdict>
  out=$(sh check-compose.sh "$1" "$2" 2>&1)
  if printf '%s\n' "$out" | grep -q -F -- "$3"; then
    passed=$((passed + 1)); echo "PASS $1 $2: $3"
  else
    failed=$((failed + 1)); echo "FAIL $1 $2: no «${3}» in:"; printf '%s\n' "$out" | tail -12
  fi
}

done_text='Готово: всё сошлось'
for kata in dc1 dc3 dc4 dc5 dc9 dc8; do expect "$kata" "$kata.compose.yaml" "$done_text"; done
for kata in dc1 dc4 dc5 dc9 dc8; do expect "$kata" dc11.fixed.compose.yaml "$done_text"; done

expect dc1 dc1-order.compose.yaml 'стек не поднялся'
expect dc1 dc1-blind.compose.yaml 'у app нет healthcheck'
expect dc3 dc3-socket.compose.yaml 'попытка 1 на чистом томе: app не дождался базы'
expect dc4 dc4-started.compose.yaml 'migrate-1 exited (0)'
expect dc4 dc1.compose.yaml 'сервис migrate не завершился с кодом 0'
expect dc5 dc4.compose.yaml 'отчёт оборвался на полпути (curl: 52)'
expect dc5 dc4.compose.yaml 'код выхода 137'
expect dc9 dc5.compose.yaml 'после down и up заметки нет'
expect dc8 dc8-env.compose.yaml 'пароль виден в docker inspect у app'
expect dc8 dc8-env.compose.yaml 'пароль виден в docker compose config'

rm -r "$work"
echo "$passed passed, $failed failed"
[ "$failed" -eq 0 ]
