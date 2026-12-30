# v116: трек «Docker для Go-сервиса», часть 2 — Compose

Тексты — в том же генераторе, что и часть 1: `docs/verification/v115/docker.mjs`. Файлы — в `docs/verification/fixtures/compose`:

```bash
sh docs/verification/fixtures/compose/verify.sh  # эталоны и неправильные файлы на живом Docker, около шести минут
```

## Что снято с живых контейнеров

Compose 2.22.0, Docker 24.0.7 в colima, `linux/arm64`, 30 декабря 2026. Образы `postgres:17-alpine` и `postgres:18-alpine`.

| Утверждение в тексте | Как снято |
|---|---|
| `depends_on` списком — app падает | `up --wait` вернул 1, в логе app `connect: connection refused` |
| `restart: always` это прячет | `up` вернул 0, у app `RestartCount` — 3, в логе шесть строк `connection refused` |
| `pg_isready` без `-h` зелёный раньше времени | при init-скрипте на 4 секунды база `healthy`, app — `connection refused`; сервер в это время слушает только сокет. С `-h 127.0.0.1` — три старта подряд без ошибок |
| Упавшая миграция останавливает запуск | `service_completed_successfully`: `up` вернул 1 и назвал сервис, app остался в состоянии `created`. `service_started`: app работает, `/notes` — `relation "notes" does not exist` |
| Срок остановки по умолчанию — 10 секунд | отчёт на 15 секунд: остановка 10,3 с, код 137, у клиента `curl` 52. С `stop_grace_period: 30s` — 14,4 с, код 0, ответ 200 |
| Без именованного тома данные теряются | после `down` и `up` список пуст; с томом заметка на месте; после `down -v` пуст |
| `postgres:18` со старым путём тома не стартует | выход 1 и сообщение образа `in 18+, these Docker images are configured to store database data…`; с томом на `/var/lib/postgresql` — стартует |
| Пароль из `secrets` не виден | его нет ни в `docker inspect`, ни в `docker compose config` |
| `container_name` мешает `--scale` | `The "app" service is using the custom container name … Remove the custom name to scale the service` |
| Init-скрипт не перечитывается на живом томе | вторая таблица, дописанная в `schema.sql`, после `down` и `up` не появилась |

Попутно выяснилось: `up --wait` в Compose 2.22 считает ошибкой любой завершившийся контейнер, даже с кодом 0, если на него не смотрит `service_completed_successfully`. В colima порт на своей машине открывается с задержкой до пары секунд, поэтому `check-compose.sh` его ждёт.

Отличие от плана: он ждал в DC3 ошибку «база не существует». На деле это `connection refused`: временный сервер TCP не слушает.

Не проверялось: Docker Desktop, Linux на amd64, Compose новее 2.22.
