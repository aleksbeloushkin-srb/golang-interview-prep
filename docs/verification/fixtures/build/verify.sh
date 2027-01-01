#!/bin/sh
# Every reference file of the build katas passes check-build.sh, every wrong one is refused with the message the track
# promises. Needs Docker with buildx and a network; from the repository root: sh docs/verification/fixtures/build/verify.sh [kata…]
set -u
here=$(cd "$(dirname "$0")" && pwd)
done_text='Готово: всё сошлось'
passed=0
failed=0
only=" $* "

expect() { # expect <kata> <Dockerfile> <text in the output> [setup command run in the folder of the katas]
  case "$only" in '  ' | *" $1 "*) ;; *) return ;; esac
  room=$(mktemp -d)
  mkdir -p "$room/project/deploy"
  cp -R "$here/../compose/app" "$room/notes"; cp -R "$here/private" "$here/zlib" "$room/"; cp -R "$here/project/." "$room/project/"
  cp "$here/check-build.sh" "$room/"
  case "$1" in
    df2 | df13) cp "$here/$2" "$room/notes/Dockerfile" ;;
    df8) cp "$here/$2" "$room/private/Dockerfile" ;;
    df14) cp "$here/$2" "$room/zlib/Dockerfile" ;;
    *) cp "$here/$2" "$room/project/deploy/Dockerfile" ;;
  esac
  if [ -n "${4:-}" ]; then (cd "$room" && eval "$4") >/dev/null 2>&1; fi
  out=$(cd "$room" && sh check-build.sh "$1" 2>&1)
  if [ -n "${twice:-}" ]; then out=$(cd "$room" && sh check-build.sh "$1" 2>&1); fi # the layers of the first run must not help the second
  if printf '%s\n' "$out" | grep -qF "$3"; then passed=$((passed + 1)); echo "PASS $1 $2${4:+ ($4)}: $3"
  else failed=$((failed + 1)); echo "FAIL $1 $2: no «$3» in:"; printf '%s\n' "$out" | sed 's/^/    /'; fi
  rm -r "$room"; twice=
}

ignore="cp '$here/df18.dockerignore' project/deploy/Dockerfile.dockerignore"
expect df2 df2.Dockerfile "$done_text"
expect df2 review/df12-2.fixed.Dockerfile "$done_text"
expect df2 df2-folders.Dockerfile "$done_text"
expect df2 df2.Dockerfile "$done_text" 'cd notes && go mod vendor'
expect df2 wrong/df2-naive.Dockerfile 'после правки main.go go build качает модули: 6'
twice=1 expect df2 wrong/df2-all-again.Dockerfile 'после новой зависимости go mod download выполняется заново'
expect df2 wrong/df2-half.Dockerfile 'после правки main.go go build качает модули: 6'
expect df2 wrong/df2-download.Dockerfile 'после правки main.go go mod download выполняется заново'
expect df2 wrong/df2-layer.Dockerfile 'после новой зависимости go mod download выполняется заново'
expect df2 wrong/df2-layer.Dockerfile 'go build каждый раз компилирует с нуля'
expect df13 df13.Dockerfile "$done_text" 'cd notes && go mod vendor'
expect df13 df13.Dockerfile 'нет папки notes/vendor'
expect df13 df2.Dockerfile "$done_text" 'cd notes && go mod vendor'
expect df13 wrong/df2-layer.Dockerfile 'без сети не собирается: go: github.com/jackc' 'cd notes && go mod vendor'
expect df8 df8.Dockerfile "$done_text"
expect df8 wrong/df8-arg.Dockerfile 'токен виден в docker history этапа build'
expect df8 wrong/df8-env-file.Dockerfile 'токен остался в образе этапа build'
expect df8 wrong/df8-second-stage.Dockerfile 'токен виден в docker history этапа build'
expect df14 df14.Dockerfile "$done_text"
expect df14 wrong/df14-dynamic.Dockerfile 'а говорит: exec /svc: no such file or directory'
expect df14 wrong/df14-off.Dockerfile 'build constraints exclude all Go files'
expect df18 df18.Dockerfile "$done_text" "$ignore"
expect df18 df18.Dockerfile "$done_text" "cp '$here/df18.dockerignore' project/.dockerignore"
expect df18 df18.Dockerfile 'в сборку попадает .env' "cp '$here/df18.dockerignore' project/deploy/.dockerignore"
expect df18 df18.Dockerfile 'в сборку попадает bin/old-build' "printf '.git\\n**/*.env\\n**/.env\\n' > project/.dockerignore"
expect df6 df6.Dockerfile "$done_text"
twice=1 expect df6 wrong/df6-own-build.Dockerfile 'для второго сервиса go build выполняется заново'
expect df6 wrong/df6-arg.Dockerfile 'цель api не собралась'
expect df6 wrong/df6-both.Dockerfile 'в образе api лежат оба бинаря'
echo "$passed passed, $failed failed"
[ "$failed" -eq 0 ]
