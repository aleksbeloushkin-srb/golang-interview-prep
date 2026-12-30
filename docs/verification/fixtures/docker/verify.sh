#!/bin/sh
# Every reference passes check.sh; every wrong solution is rejected for its own reason. Needs Docker; takes about two minutes.
# usage: sh verify.sh
set -u
cd "$(dirname "$0")" || exit 1
passed=0
failed=0

expect() { # expect <kata> <file> <text of the verdict>
  out=$(sh check.sh "$1" "$2" 2>&1)
  if printf '%s\n' "$out" | grep -q -F -- "$3"; then
    passed=$((passed + 1)); echo "PASS $1 $2: $3"
  else
    failed=$((failed + 1)); echo "FAIL $1 $2: no «${3}» in:"; printf '%s\n' "$out" | tail -12
  fi
}

done_text='Готово: всё сошлось'
for kata in df1 df7 df5 df4 df3; do expect "$kata" "$kata.Dockerfile" "$done_text"; done
expect df9 df9.dockerignore "$done_text"

expect df1 wrong/df1-root.Dockerfile 'процесс работает от root'
expect df1 review/df12-1.Dockerfile 'в нём остался компилятор'
expect df1 review/df12-1.Dockerfile '137 — убит SIGKILL'
expect df1 review/df12-3.Dockerfile 'сервис запускает строка для оболочки'
expect df1 review/df12-1.fixed.Dockerfile "$done_text"
expect df5 review/df12-3.fixed.Dockerfile "$done_text"
expect df7 df1.Dockerfile 'сервис называет себя «dev», а собирали 1.4.2'
expect df5 df1.Dockerfile 'HEALTHCHECK не задан'
expect df5 wrong/df5-curl.Dockerfile 'состояние unhealthy: OCI runtime exec failed'
expect df3 df1.Dockerfile 'финальный этап — не scratch'
for text in 'no certificates' 'unknown time zone' 'no such file or directory' 'the process is root'; do expect df3 wrong/df3-bare.Dockerfile "$text"; done
expect df9 wrong/df9-shallow.dockerignore 'в сборку попадает deploy/prod.env'
expect df9 wrong/df9-readme.dockerignore 'правка README или .env пересобирает всё'
expect df9 wrong/df9-strict.dockerignore 'go.mod не попал в сборку'

# df4 starts from a script without exec: the same Dockerfile with that script
work=$(mktemp -d)
cp main.go go.mod df4.Dockerfile check.sh "$work/" && cp wrong/entrypoint.sh "$work/"
out=$(cd "$work" && sh check.sh df4 df4.Dockerfile 2>&1)
if printf '%s\n' "$out" | grep -q 'SIGTERM до сервиса не дошёл'; then passed=$((passed + 1)); echo "PASS df4 script without exec"; else failed=$((failed + 1)); echo "FAIL df4 script without exec"; printf '%s\n' "$out"; fi
rm -r "$work"

echo "$passed passed, $failed failed"
[ "$failed" -eq 0 ]
