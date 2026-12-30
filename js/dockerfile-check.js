/* Проверка Dockerfile по тексту: разбор на этапы и инструкции, правила катов, ответ со строкой и причиной.
   Образ здесь не собирается — это делает check.sh на своём компьютере. Без DOM — всё до «ЭКРАН»;
   тесты — scripts/dockerfile-check.test.mjs, на тех же файлах, что проверены настоящей сборкой. */

const DOCKERFILE_OPS = ["ADD", "ARG", "CMD", "COPY", "ENTRYPOINT", "ENV", "EXPOSE", "FROM", "HEALTHCHECK", "LABEL", "MAINTAINER", "ONBUILD", "RUN", "SHELL", "STOPSIGNAL", "USER", "VOLUME", "WORKDIR"];

/* --- РАЗБОР --- */

// Инструкции с номерами строк: продолжения через «\», комментарии внутри них и heredoc склеены в одну инструкцию.
function dockerfileInstructions(text) {
  const lines = String(text || "").replace(/^﻿/, "").split(/\r?\n/);
  const found = [];
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim() || lines[i].trim().startsWith("#")) continue;
    const line = i + 1;
    let body = lines[i].trim();
    while (/\\\s*$/.test(body) && i + 1 < lines.length) {
      const next = lines[++i].trim();
      body = body.replace(/\\\s*$/, "") + (next && !next.startsWith("#") ? next : "\\");
    }
    const heredoc = /<<-?\s*["']?(\w+)["']?/.exec(body);
    if (heredoc) while (i + 1 < lines.length && lines[++i].trim() !== heredoc[1]) body += `\n${lines[i]}`;
    const parts = /^(\S+)\s*([\s\S]*)$/.exec(body.replace(/\\\s*$/, ""));
    if (parts) found.push({ op: parts[1].toUpperCase(), args: parts[2].trim(), line });
  }
  return found;
}

// ["/svc"] — exec-форма; всё остальное Docker отдаст оболочке, в том числе ['/svc'] с одинарными кавычками.
function dockerfileExec(args) {
  try {
    const value = JSON.parse(args);
    return Array.isArray(value) && value.length > 0 && value.every(item => typeof item === "string") ? value : null;
  } catch {
    return null;
  }
}

function dockerfileVariables(text, values) {
  return text.replace(/\$\{(\w+)(?::-([^}]*))?\}|\$(\w+)/g, (all, name, fallback, short) => values[name || short] || fallback || all);
}

// Этапы по порядку: { name, image, line, items }. base — этап, от которого продолжает этот, или null.
function parseDockerfile(text) {
  const globals = {}, stages = [], unknown = [];
  for (const item of dockerfileInstructions(text)) {
    if (!DOCKERFILE_OPS.includes(item.op)) unknown.push(item);
    else if (item.op === "FROM") {
      const [, image = "", name = ""] = /^(?:--\S+\s+)*(\S+)(?:\s+AS\s+(\S+))?\s*$/i.exec(item.args) || [];
      const source = dockerfileVariables(image, globals);
      stages.push({ name: name.toLowerCase(), image: source, line: item.line, items: [], base: stages.find(stage => stage.name && stage.name === source.toLowerCase()) || null });
    } else if (stages.length) stages[stages.length - 1].items.push(item);
    else if (item.op === "ARG") Object.assign(globals, Object.fromEntries(dockerfilePairs(item)));
  }
  return { stages, unknown };
}

// ARG и ENV объявляют несколько имён сразу: A=1 B="x y" → [["A", "1"], ["B", "x y"]]. Старая запись ENV A 1 — одно имя.
function dockerfilePairs({ op, args }) {
  if (op === "ENV" && !/^\S+=/.test(args)) return [[args.split(/\s+/)[0], args.replace(/^\S+\s*/, "")]];
  return [...args.matchAll(/([\w.-]+)(?:=("(?:[^"\\]|\\.)*"|'[^']*'|\S*))?/g)].map(([, name, value = ""]) => [name, value.replace(/^["']|["']$/g, "")]);
}

// Инструкции этапа вместе с теми, что он унаследовал от этапа-основы.
function stageItems(stage) {
  return stage ? [...stageItems(stage.base), ...stage.items] : [];
}

// Финальный этап: { image — внешний образ в основании, line, items — со всем унаследованным }.
function dockerfileFinal({ stages }) {
  const last = stages[stages.length - 1];
  let root = last;
  while (root.base) root = root.base;
  return { image: root.image, line: last.line, items: stageItems(last) };
}

const lastOf = (items, op) => items.filter(item => item.op === op).pop() || null;
const isGoImage = image => /(^|\/)golang(:|@|$)/.test(image);
const isBare = image => image === "scratch" || /(^|\/)distroless\//.test(image); // ни оболочки, ни утилит

// Команды go build со своим этапом: RUN может содержать их несколько.
function goBuilds({ stages }) {
  return stages.flatMap(stage => stage.items.filter(item => item.op === "RUN" && /\bgo\s+(build|install)\b/.test(item.args)).map(item => ({ stage, item })));
}

// Значение -ldflags; literal — оно в одинарных кавычках, и оболочка не подставит в него переменные.
function goLdflags(args) {
  const [, double, single, bare] = /-ldflags[= ]\s*(?:"((?:[^"\\]|\\.)*)"|'([^']*)'|(\S+))/.exec(args) || [];
  return { text: double || single || bare || "", literal: single !== undefined };
}

// COPY финального этапа, который кладёт что-то по этому пути; сам путь — последний в списке.
function copiesTo(file, path) {
  return dockerfileFinal(file).items.find(item => {
    const args = item.args.replace(/^(--\S+\s+)*/, "");
    return item.op === "COPY" && path.test((dockerfileExec(args) || args.split(/\s+/)).pop());
  }) || null;
}

// Имя образа не говорит, какая это версия: что именно не так, или "" — всё в порядке.
function imageWithoutVersion(image) {
  if (image === "scratch" || image.includes("@")) return "";
  const tag = (/:([^/]+)$/.exec(image) || [])[1];
  if (!tag || tag === "latest") return `у \`${image}\` нет версии`;
  return isGoImage(image) && !/^\d/.test(tag) ? `в теге \`${image}\` нет версии Go` : "";
}

/* --- ПРАВИЛА: title — что должно быть; find — чего не хватает: [{ line, text }]; why — чем это кончится --- */

// Имя кончается словом-секретом: DB_PASSWORD — да, DB_PASSWORD_FILE и TOKEN_TTL — нет.
const SECRET_NAME = /(^|_)(TOKEN|PASSWORD|PASSWD|PASS|SECRET|CREDENTIALS|(API|PRIVATE|ACCESS|SECRET)_?KEY)$/i;

const DOCKERFILE_RULES = {
  stages: {
    title: "Компилятор остаётся в этапе сборки",
    why: "Образ с компилятором и исходниками тяжелее в десятки раз: на Debian — около гигабайта вместо 9 МБ. Он дольше скачивается при выкате и несёт на прод всё, что в нём найдут.",
    find: file => {
      const final = dockerfileFinal(file);
      if (isGoImage(final.image)) return [{ line: final.line, text: "финальный этап построен на образе с компилятором Go" }];
      return goBuilds(file).filter(({ stage }) => stage === file.stages[file.stages.length - 1]).map(({ item }) => ({ line: item.line, text: "сборка идёт в финальном этапе" }));
    }
  },
  tags: {
    title: "У базовых образов названа версия",
    why: "Тег `latest` и его отсутствие — одно и то же: завтра под ним окажется другая версия, и сломанную сборку не с чем сравнить. Полностью неизменен только дайджест, `образ@sha256:…`.",
    find: ({ stages }) => [
      ...stages.filter(stage => !stage.base).map(stage => ({ line: stage.line, text: imageWithoutVersion(stage.image) })),
      ...foreignCopies(stages).map(({ line, from }) => ({ line, text: /[/:.]/.test(from) ? imageWithoutVersion(from) : `этапа \`${from}\` выше нет, и Docker будет искать образ \`${from}:latest\`` }))
    ].filter(({ text }) => text)
  },
  static: {
    title: "Финальный образ — distroless или scratch",
    why: "Статическому бинарю не нужны ни пакеты, ни оболочка. Всё лишнее придётся обновлять из-за чужих уязвимостей.",
    find: file => {
      const final = dockerfileFinal(file);
      return isBare(final.image) ? [] : [{ line: final.line, text: `финальный образ — \`${final.image}\`` }];
    }
  },
  scratch: {
    title: "Финальный этап — scratch",
    why: "Ката про пустой образ: всё, что нужно процессу, приносишь сам.",
    find: file => {
      const final = dockerfileFinal(file);
      return final.image === "scratch" ? [] : [{ line: final.line, text: `финальный образ — \`${final.image}\`` }];
    }
  },
  cgo: {
    title: "Бинарь собран без cgo",
    why: "Если в образе сборки есть C-компилятор, пакет `net` соберётся с cgo и бинарю понадобится libc. В distroless static и в scratch её нет: контейнер упадёт при старте с «no such file or directory».",
    find: file => goBuilds(file)
      .filter(({ stage, item }) => {
        const inline = /\bCGO_ENABLED=(\S+)/.exec(item.args);
        const earlier = stageItems(stage).filter(other => ["ENV", "ARG"].includes(other.op) && other.line < item.line).flatMap(dockerfilePairs).filter(([name]) => name === "CGO_ENABLED").pop();
        return (inline ? inline[1] : earlier && earlier[1]) !== "0";
      })
      .map(({ item }) => ({ line: item.line, text: "перед `go build` не выключен cgo" }))
  },
  trim: {
    title: "В бинаре нет путей сборки и отладочных таблиц",
    why: "`-trimpath` убирает пути машины сборки, `-s` — таблицу символов и DWARF, `-w` в него уже входит. Бинарь меньше примерно на треть, стек паники остаётся читаемым.",
    find: file => goBuilds(file).flatMap(({ item }) => [
      /-trimpath\b/.test(item.args) ? null : { line: item.line, text: "нет `-trimpath`" },
      /(^|\s)-s(\s|$)/.test(goLdflags(item.args).text) ? null : { line: item.line, text: "в `-ldflags` нет `-s`" }
    ]).filter(Boolean)
  },
  user: {
    title: "Процесс работает не от root",
    why: "Без `USER` сервис — root внутри контейнера. Ошибка в нём или в настройке томов сразу даёт права root.",
    find: file => {
      const final = dockerfileFinal(file), user = lastOf(final.items, "USER");
      if (!user) return /:[^/]*nonroot/.test(final.image) ? [] : [{ line: final.line, text: "в финальном этапе не задан пользователь" }];
      if (/^(root|0)(:|$)/i.test(user.args)) return [{ line: user.line, text: "пользователь — root" }];
      const named = final.image === "scratch" && !/^\d|\$/.test(user.args) && !copiesTo(file, /^\/etc(\/passwd)?\/?$/);
      return named ? [{ line: user.line, text: `в scratch нет \`/etc/passwd\`: имени \`${user.args}\` Docker не найдёт, и контейнер не запустится` }] : [];
    }
  },
  exec: {
    title: "Сервис запускается в exec-форме",
    why: "Строку Docker отдаёт `/bin/sh -c`. На Debian оболочка остаётся первым процессом и не передаёт SIGTERM: `docker stop` ждёт 10 секунд и убивает сервис. На Alpine та же строка случайно работает. В distroless оболочки нет, и контейнер не стартует.",
    find: file => {
      const final = dockerfileFinal(file), start = lastOf(final.items, "ENTRYPOINT") || lastOf(final.items, "CMD");
      if (!start) return [{ line: final.line, text: "нет ни `ENTRYPOINT`, ни `CMD`: запускать нечего" }];
      const command = dockerfileExec(start.args);
      if (!command) return [{ line: start.line, text: /^\[.*'/.test(start.args) ? "в exec-форме кавычки двойные: с одинарными это снова строка для оболочки" : `\`${start.op}\` в shell-форме` }];
      return /^(.*\/)?(ba|da|a)?sh$/.test(command[0]) && command[1] === "-c" ? [{ line: start.line, text: "exec-форма запускает оболочку: первым процессом станет `sh`, а не сервис" }] : [];
    }
  },
  copy: {
    title: "Свои файлы копирует COPY, а не ADD",
    why: "`ADD` — это `COPY` с сюрпризами: архив, названный источником, он распакует, а по адресу скачает файл. Когда пишешь `COPY`, читателю не нужно гадать, что имелось в виду.",
    find: ({ stages }) => stages.flatMap(stage => stage.items)
      .filter(item => item.op === "ADD" && !/^(--\S+\s+)*(https?:|git@)/.test(item.args) && !/\.(tar|tgz|txz|tbz2?)\b/.test(item.args))
      .map(item => ({ line: item.line, text: "свои файлы добавляет `ADD`" }))
  },
  version: {
    title: "Версия приходит снаружи и попадает в бинарь",
    why: "Без версии в самом бинаре по логам и `/version` не понять, какой код сейчас отвечает.",
    find: file => {
      const builds = goBuilds(file);
      if (!builds.length) return [{ line: 1, text: "нет `go build`" }];
      return builds.flatMap(({ stage, item: { args, line } }) => {
        const { text, literal } = goLdflags(args);
        const [, name, fallback] = /-X\s+["']?main\.version=["']?\$\{?(\w+)(:-[^}]+)?/.exec(text) || [];
        if (!name) return [{ line, text: "`-ldflags` не задаёт `main.version` из аргумента сборки" }];
        if (literal) return [{ line, text: `в одинарных кавычках оболочка не подставит \`$${name}\`: версией станет само это слово` }];
        const declared = items => items.filter(item => item.op === "ARG" && item.line < line).flatMap(dockerfilePairs).filter(([known]) => known === name).pop();
        const own = declared(stage.items);
        if (!own && declared(stageItems(stage.base))) return [{ line, text: `\`ARG ${name}\` объявлен в этапе-основе: старый сборщик его сюда не передаст` }];
        if (!own) return [{ line, text: `аргумент \`${name}\` не объявлен в этом этапе до \`RUN\`: подставится пустая строка` }];
        return own[1] || fallback ? [] : [{ line, text: `у \`ARG ${name}\` нет значения по умолчанию: без \`--build-arg\` версия будет пустой` }];
      });
    }
  },
  health: {
    title: "HEALTHCHECK запускает то, что есть в образе",
    why: "В distroless и scratch нет ни `/bin/sh`, ни `curl`, в `debian:slim` нет `curl`. Проверка каждый раз падает, и живой контейнер навсегда `unhealthy`.",
    find: file => {
      const final = dockerfileFinal(file), check = lastOf(final.items, "HEALTHCHECK");
      if (!check || /^NONE\b/i.test(check.args)) return [{ line: final.line, text: "нет `HEALTHCHECK`" }];
      const command = check.args.replace(/^(--\S+\s+)*CMD\s*/i, "");
      const tool = (/\b(curl|wget)\b/.exec(command) || [])[1];
      const installed = !isBare(final.image) && (final.items.some(item => item.op === "RUN" && new RegExp(`\\b(add|install)\\b[^&;]*\\b${tool}\\b`).test(item.args)) || (tool === "wget" && /(^|\/)(alpine|busybox)(:|@|$)/.test(final.image)));
      if (tool && !installed) return [{ line: check.line, text: `проверка зовёт \`${tool}\`, а в образе его нет` }];
      return isBare(final.image) && !dockerfileExec(command) ? [{ line: check.line, text: "команда проверки в shell-форме, а оболочки в образе нет" }] : [];
    }
  },
  certs: {
    title: "В scratch есть CA-сертификаты",
    why: "Без них любой запрос по HTTPS падает: `x509: certificate signed by unknown authority`.",
    find: file => (copiesTo(file, /^\/etc\/(ssl|pki)\b/) ? [] : [{ line: dockerfileFinal(file).line, text: "сертификаты в финальный этап никто не копирует" }])
  },
  zones: {
    title: "В scratch есть часовые пояса",
    why: "Базы поясов в пустом образе нет: `time.LoadLocation` вернёт `unknown time zone`. Её можно встроить в бинарь или скопировать.",
    find: file => (goBuilds(file).some(({ item }) => /-tags[= ]\S*\btimetzdata\b/.test(item.args)) || copiesTo(file, /zoneinfo/)
      ? [] : [{ line: dockerfileFinal(file).line, text: "часовых поясов не видно: нет ни `-tags timetzdata`, ни `zoneinfo`. Если они встроены в коде через `import _ \"time/tzdata\"`, правило можно пропустить" }])
  },
  tmp: {
    title: "В scratch есть /tmp",
    why: "`os.CreateTemp` и загрузка больших форм пишут в `/tmp`. Без каталога — `no such file or directory`, с чужим владельцем — `permission denied`.",
    find: file => {
      const copy = copiesTo(file, /^\/tmp\/?$/);
      if (!copy) return [{ line: dockerfileFinal(file).line, text: "каталога `/tmp` в образе нет" }];
      return /--(chown|chmod)=/.test(copy.args) ? [] : [{ line: copy.line, text: "у `/tmp` не задан владелец: он достанется root, и сервис не сможет в него писать" }];
    }
  },
  secrets: {
    title: "В ARG и ENV нет секретов",
    why: "Значение `ENV` видно в `docker inspect` у любого, кто достал образ, `ARG` финального этапа — в `docker history`. Удалить его следующей строкой нельзя: слой остаётся.",
    find: ({ stages }) => stages.flatMap(stage => stage.items).filter(item => ["ARG", "ENV"].includes(item.op))
      .flatMap(item => dockerfilePairs(item).map(([name, value]) => {
        if (SECRET_NAME.test(name)) return { line: item.line, text: `\`${item.op} ${name}\` похож на секрет` };
        return /:\/\/[^\s:/@]+:[^\s:/@$]+@/.test(value) ? { line: item.line, text: `в адресе \`${name}\` записан пароль` } : null;
      })).filter(Boolean)
  }
};

// COPY --from, который ведёт не к этапу выше: Docker примет это слово за имя образа.
function foreignCopies(stages) {
  return stages.flatMap((stage, i) => stage.items.filter(item => item.op === "COPY").map(item => ({ line: item.line, from: (/--from=(\S+)/.exec(item.args) || [])[1], known: stages.slice(0, i) })))
    .filter(({ from, known }) => from && !(/^\d+$/.test(from) ? Number(from) < known.length : known.some(stage => stage.name === from.toLowerCase())));
}

// Ответ на весь файл: { error } — разбирать нечего, иначе { results: [{ id, title, why, found }] }.
function checkDockerfile(text, ruleIds) {
  if (!String(text || "").trim()) return { error: "Вставь свой Dockerfile: пока поле пустое.", results: [] };
  const file = parseDockerfile(text);
  if (file.unknown.length) return { error: `Строка ${file.unknown[0].line}: инструкции «${file.unknown[0].op.slice(0, 20)}» в Dockerfile нет.`, results: [] };
  if (!file.stages.length) return { error: "Нет ни одного `FROM`: с него начинается каждый этап.", results: [] };
  return { error: "", results: ruleIds.map(id => ({ id, title: DOCKERFILE_RULES[id].title, why: DOCKERFILE_RULES[id].why, found: DOCKERFILE_RULES[id].find(file) })) };
}

/* --- ЭКРАН: поле и ответ под катой трека; черновик — в sessionStorage, как у задач практикума (practiceDraft) --- */

function dockerfileCheckNode(stepId, ruleIds) {
  const area = practiceEl("textarea", { id: `dockerfile-${stepId}`, className: "dockerfile-input", rows: "10", spellcheck: "false", autocapitalize: "none", autocomplete: "off" });
  area.value = practiceDraft(`dockerfile-${stepId}`);
  area.addEventListener("input", () => practiceDraft(`dockerfile-${stepId}`, area.value));
  const answer = practiceEl("div", { className: "dockerfile-answer", role: "status" });
  const button = practiceEl("button", { type: "button", className: "btn", text: "Проверить по правилам" });
  button.addEventListener("click", () => {
    const { error, results } = checkDockerfile(area.value, ruleIds);
    const failed = results.filter(rule => rule.found.length);
    const summary = error || (failed.length ? `Сошлось ${results.length - failed.length} из ${results.length}` : `Все правила сошлись: ${results.length}. Теперь собери образ и запусти check.sh`);
    answer.replaceChildren(practiceEl("p", { className: "dockerfile-summary" }, practiceInlineCode(summary)), practiceEl("ul", { className: "dockerfile-rules" }, results.map(dockerfileRuleNode)));
  });
  return practiceEl("details", { className: "practice-hint dockerfile-check" }, [
    practiceEl("summary", { text: "Проверить свой Dockerfile по тексту" }),
    practiceEl("label", { for: area.id, text: "Твой Dockerfile" }),
    area,
    button,
    answer
  ]);
}

function dockerfileRuleNode({ title, why, found }) {
  return practiceEl("li", { className: found.length ? "is-bad" : "is-good" }, [
    practiceEl("strong", { text: `${found.length ? "✗" : "✓"} ${title}` }),
    ...found.map(({ line, text }) => practiceEl("p", {}, [`Строка ${line}: `, ...practiceInlineCode(text)])),
    found.length ? practiceEl("p", { className: "muted-text" }, practiceInlineCode(why)) : null
  ]);
}
