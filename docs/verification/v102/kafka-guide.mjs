// v102: the Kafka theory of Thursday, week 9 — ten interview questions, an answer to reveal after one's own try.
// A section's qa item: q — the question as an interviewer asks it, ru — the point, en — the answer to say aloud.
export const KAFKA_GUIDE = {
  title: "Kafka на собеседовании: 10 вопросов",
  intro: [
    "Полчаса теории перед тем, как поднять Kafka в Docker Compose: вопросы, которые бэкендеру задают про Kafka чаще всего. На каждый сначала ответь вслух сам, потом открой ответ — суть по-русски и формулировку по-английски секунд на 30."
  ],
  sections: [
    {
      id: "order",
      title: "1. Порядок, партиции, группы",
      qa: [
        {
          q: "Does Kafka guarantee message order?",
          ru: "Только внутри партиции. Продюсер выбирает партицию по хешу ключа, поэтому все сообщения одного ключа — например, ID счёта — попадают в одну партицию и читаются по порядку. Между партициями порядка нет. Повтор отправки переставит сообщения, только если идемпотентность выключена и в полёте больше одного запроса; идемпотентный продюсер держит порядок до 5 запросов в полёте. В Go проверь партиционер: `Writer` из segmentio/kafka-go по умолчанию раскладывает по кругу и ключ не смотрит, а librdkafka хеширует иначе, чем Java, — один ключ от двух продюсеров попадёт в разные партиции.",
          en: "Only within a partition. The producer hashes the message key to pick a partition, so all events with the same key — say, one account — land in one partition and are consumed in order. There is no order across partitions. Retries can reorder messages only with idempotence off and more than one request in flight, so I keep the producer idempotent and check that my client really partitions by key."
        },
        {
          q: "What is a consumer group?",
          ru: "Потребители одной группы делят партиции топика: каждую партицию в группе читает ровно один потребитель. Поэтому параллелизм группы не больше числа партиций, лишние потребители простаивают. Разные группы читают один топик независимо, у каждой свои offset.",
          en: "A consumer group shares the partitions of a topic: each partition is read by exactly one consumer of the group. So the group's parallelism is capped by the number of partitions, and extra consumers sit idle. Different groups read the same topic independently, each with its own committed offsets."
        },
        {
          q: "What happens during a rebalance?",
          ru: "Потребитель вошёл в группу, вышел, не присылал heartbeat дольше `session.timeout.ms` или не вызывал `poll` дольше `max.poll.interval.ms` — группа перераспределяет партиции. Партиция может уйти к другому потребителю раньше, чем прежний закоммитил offset, и новый прочитает часть сообщений повторно: ещё одна причина делать обработку идемпотентной, а offset коммитить и при отзыве партиции. Классический ребаланс по умолчанию останавливает всю группу; кооперативный (`cooperative-sticky`, новый протокол групп в Kafka 4) забирает только переезжающие партиции.",
          en: "When a consumer joins, leaves, stops heartbeating for the session timeout or doesn't poll within max.poll.interval.ms, the group reassigns partitions. A partition can move before its old owner committed the offset, so the new owner replays some messages — one more reason for idempotent handling and for committing when partitions are revoked. The classic eager rebalance stops the whole group; cooperative rebalancing moves only the partitions that change owner."
        }
      ],
      links: [
        { t: "Apache Kafka: Introduction — main concepts", u: "https://kafka.apache.org/intro/#main-concepts-and-terminology" },
        { t: "Apache Kafka: Design — The Consumer", u: "https://kafka.apache.org/44/design/design/#the-consumer" },
        { t: "Apache Kafka: consumer configs — max.poll.interval.ms", u: "https://kafka.apache.org/44/configuration/consumer-configs/#consumerconfigs_max.poll.interval.ms" }
      ]
    },
    {
      id: "delivery",
      title: "2. Доставка: offset, гарантии, outbox",
      qa: [
        {
          q: "When do you commit the offset?",
          ru: "После того как эффект обработки сохранён, например в базе. Коммит до обработки при падении теряет сообщение — at-most-once; коммит после даёт повтор — at-least-once, а повтор гасит идемпотентность. Автокоммит коммитит то, что клиент уже выдал: в Java — сообщения прошлого `poll`, это безопасно, только если обработка закончилась до следующего; в librdkafka — в фоне по таймеру, поэтому `enable.auto.offset.store=false` и offset сохраняют после эффекта. В segmentio/kafka-go `ReadMessage` в группе коммитит при чтении — для платежей `FetchMessage` и `CommitMessages`.",
          en: "After the effect is durable, for example committed in the database. Committing before processing loses the message on a crash — at-most-once; committing after may replay it — at-least-once, and idempotent handling makes the replay harmless. Auto-commit commits whatever the client already handed out, so for payments I commit explicitly, after the effect."
        },
        {
          q: "At-least-once or exactly-once?",
          ru: "Exactly-once внутри Kafka есть: идемпотентный продюсер и транзакции, а потребитель с `isolation.level=read_committed` не видит незафиксированного. Это покрывает цепочку «прочитал из топика → записал в топик», если offset входного топика коммитится в той же транзакции (`sendOffsetsToTransaction`). Как только есть внешний эффект — база, платёжный шлюз, письмо, — доставка снова at-least-once, и эффект ровно один раз даёт идемпотентность: ID события в той же транзакции, что и эффект.",
          en: "Kafka has exactly-once inside Kafka: an idempotent producer plus transactions, read with isolation level read_committed, with the input offsets committed in the same transaction. That covers read-process-write from topic to topic. Once there is an external side effect — a database, a payment gateway, an email — delivery is at-least-once again, and I get the effect exactly once by deduplicating on the event ID in the same transaction as the effect."
        },
        {
          q: "What do acks=all and min.insync.replicas give you?",
          ru: "С `acks=all` лидер подтверждает запись, когда её получили все реплики из ISR — списка синхронных реплик. `min.insync.replicas` задаёт, сколько их нужно минимум, считая лидера: если меньше, запись отклоняется, а не принимается с риском потери. Обычная настройка — фактор репликации 3, `min.insync.replicas=2`, `acks=all`: потеря одного брокера не теряет подтверждённых записей, потеря двух останавливает запись. Java-продюсер с Kafka 3.2 по умолчанию — `acks=all` и идемпотентный. У Go-клиентов умолчания другие: librdkafka — `acks=all` без идемпотентности, Sarama — `acks=1`, `Writer` из segmentio/kafka-go — без подтверждений.",
          en: "With acks=all the leader acknowledges a write only after all in-sync replicas have it. min.insync.replicas sets how many replicas, the leader included, must be in sync; below that the write is rejected instead of being accepted at risk. A common setup is replication factor 3, min.insync.replicas 2 and acks=all: losing one broker loses no acknowledged write. Client defaults differ, so I set acks and idempotence explicitly."
        },
        {
          q: "Why a transactional outbox instead of publishing after commit?",
          ru: "Записать в базу и отправить в Kafka атомарно нельзя — это двойная запись. Упал между commit и отправкой — событие потеряно; отправил до commit, а транзакция откатилась — событие о переводе, которого нет. Outbox пишет событие строкой в той же транзакции, relay публикует его позже: доставка at-least-once, потребитель дедуплицирует. Подробно — c52 и W9-1.",
          en: "Writing to the database and publishing to Kafka cannot be atomic — it's a dual write. Crash between the commit and the send and the event is lost; send before the commit and a rollback announces a transfer that never happened. With an outbox the event is a row in the same transaction, and a relay publishes it later: at-least-once delivery, with idempotent consumers."
        }
      ],
      links: [
        { t: "Apache Kafka: Design — Message Delivery Semantics", u: "https://kafka.apache.org/44/design/design/#message-delivery-semantics" },
        { t: "Apache Kafka: Design — Replication", u: "https://kafka.apache.org/44/design/design/#replication" },
        { t: "Apache Kafka: producer configs — enable.idempotence", u: "https://kafka.apache.org/44/configuration/producer-configs/#producerconfigs_enable.idempotence" }
      ]
    },
    {
      id: "operations",
      title: "3. Ошибки, лаг, хранение",
      qa: [
        {
          q: "What do you do with a message that keeps failing?",
          ru: "Отделяю временную ошибку от постоянной. Временную повторяю с паузой и пределом попыток; постоянную — битый формат, нарушенное правило — сразу отправляю в DLQ, отдельный топик с причиной, иначе одно сообщение остановит всю партицию. Если важен порядок по ключу, после ухода сообщения в DLQ следующие сообщения того же ключа тоже паркуются. Коммит — только когда сообщение обработано или уже лежит в DLQ. Пауза в цикле держит всю партицию и может превысить `max.poll.interval.ms`, поэтому долгие повторы уводят в отдельный retry-топик. Это задача W9-3.",
          en: "I separate transient errors from permanent ones. Transient ones are retried with backoff and a limit; permanent ones — a malformed payload, a broken business rule — go straight to a dead-letter topic with the reason, so one bad message doesn't block the partition. If per-key order matters, later messages with the same key are parked too. The offset is committed only once the message is processed or safely in the DLQ, and long retries go to a retry topic so they don't stall the partition."
        },
        {
          q: "What is consumer lag, and how do you scale consumers?",
          ru: "Лаг — разница между концом лога партиции (log-end offset) и закоммиченным offset группы: сколько сообщений ждёт обработки. Растущий лаг — главный алерт потребителя. Масштабируют, добавляя потребителей в группу, но не больше числа партиций. Дальше — больше партиций (ключи переедут в другие партиции, и на переходе порядок по ключу нарушится) или быстрее обработка, например пачками.",
          en: "Lag is the gap between a partition's latest offset and the group's committed offset — how far behind we are. Growing lag is the main consumer alert. I scale by adding consumers, but only up to the number of partitions; beyond that I add partitions — which remaps keys, so per-key order breaks during the switch — or make processing faster, for example in batches."
        },
        {
          q: "Retention or log compaction?",
          ru: "Retention удаляет старые сегменты по времени или размеру — `retention.ms`, `retention.bytes`; по умолчанию 7 дней. Compaction (`cleanup.policy=compact`) хранит для каждого ключа как минимум последнее значение: топик становится таблицей «ключ → текущее состояние», а запись с пустым значением — tombstone — удаляет ключ. События переводов — retention; текущий статус или настройки — compaction.",
          en: "Retention deletes old log segments by time or size — seven days by default. Compaction keeps at least the latest value for every key, so the topic works like a table of current state; a record with a null value, a tombstone, deletes the key. Transfer events use retention; current status or settings use compaction."
        }
      ],
      links: [
        { t: "Apache Kafka: Design — Log Compaction", u: "https://kafka.apache.org/44/design/design/#log-compaction" },
        { t: "Apache Kafka: topic configs — retention.ms", u: "https://kafka.apache.org/44/configuration/topic-configs/#topicconfigs_retention.ms" }
      ]
    }
  ]
};

export const KAFKA_GUIDE_LINKS = [
  ["g-kafka-interview", "kafka-interview", null, "Kafka на собеседовании: 10 вопросов"]
];
