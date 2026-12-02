# Практикум трека sync с golang.org/x/sync — эталон и тесты

Отдельный модуль: эталон `loader` использует `golang.org/x/sync/singleflight`, а тесты — `testing/synctest`, который есть с Go 1.25. Проверено Go 1.27.3 с `golang.org/x/sync` v0.18.0.

```bash
go vet ./... && go test -race -count=1 ./...
```
