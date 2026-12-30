// The rules for a Dockerfile (js/dockerfile-check.js) on the files that were built and run for real: docs/verification/fixtures/docker
// (verify.sh). A reference has nothing to answer for, a wrong file is caught for its own reason.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const context = createContext({});
runInContext(`${read('data/tracks.js')}\n${read('js/dockerfile-check.js')}\nObject.assign(globalThis, { TRACKS, DOCKERFILE_RULES, parseDockerfile, dockerfileExec, checkDockerfile });`, context);
const { TRACKS, DOCKERFILE_RULES, parseDockerfile, dockerfileExec, checkDockerfile } = context;

const fixture = (name, folder = 'docker') => read(`docs/verification/fixtures/${folder}/${name}`);
const ALL = Object.keys(DOCKERFILE_RULES);
const steps = TRACKS['track-docker'].blocks.flatMap(block => block.steps);
const rulesOf = label => [...steps.find(step => step.label === label).dockerfile];
const caught = (text, rules = ALL) => { const { error, results } = checkDockerfile(text, rules); assert.equal(error, ''); return Array.from(results.filter(r => r.found.length), r => r.id); };
const lines = (text, rule) => Array.from(checkDockerfile(text, [rule]).results[0].found, f => f.line);

test('every reference passes the rules of its kata', () => {
  for (const [label, file] of [['DF1', 'df1'], ['DF7', 'df7'], ['DF5', 'df5'], ['DF3', 'df3'], ['DF12.1', 'review/df12-1.fixed'], ['DF12.3', 'review/df12-3.fixed']]) {
    assert.deepEqual(caught(fixture(`${file}.Dockerfile`), rulesOf(label)), [], label);
  }
});

test('a wrong file is caught for its own reasons and nothing else', () => {
  const rules = rulesOf('DF1');
  assert.deepEqual(caught(fixture('wrong/df1-root.Dockerfile'), rules), ['tags', 'user']);
  assert.deepEqual(caught(fixture('wrong/df5-curl.Dockerfile'), rulesOf('DF5')), ['health']);
  assert.deepEqual(caught(fixture('wrong/df3-bare.Dockerfile'), rulesOf('DF3')).sort(), ['certs', 'tmp', 'user', 'zones']);
  assert.deepEqual(caught(fixture('wrong/df4-shell.Dockerfile'), rules).sort(), ['exec', 'static', 'user']);
  assert.deepEqual(caught(fixture('df1.Dockerfile'), rulesOf('DF7')), ['version']);
  assert.deepEqual(caught(fixture('df1.Dockerfile'), rulesOf('DF5')), ['health']);
});

test('both review files are caught by the rules their answers name', () => {
  assert.deepEqual(caught(fixture('review/df12-1.Dockerfile'), rulesOf('DF12.1')).sort(), [...rulesOf('DF12.1')].sort());
  assert.deepEqual(caught(fixture('review/df12-3.Dockerfile'), rulesOf('DF12.3')).sort(), ['exec', 'health', 'secrets', 'static']);
  assert.deepEqual(lines(fixture('review/df12-3.Dockerfile'), 'secrets'), [7, 8]);
});

test('every kata names only known rules, every rule explains itself and is used', () => {
  const used = new Set(steps.flatMap(step => step.dockerfile || []));
  assert.deepEqual([...used].filter(id => !ALL.includes(id)), []);
  assert.deepEqual(ALL.filter(id => !used.has(id)), []);
  for (const [id, rule] of Object.entries(DOCKERFILE_RULES)) {
    assert.ok(rule.title && rule.why, id);
    assert.equal((rule.why.match(/`/g) || []).length % 2, 0, id);
  }
});

test('parsing: continuations, comments inside them, lower case, CRLF, a heredoc', () => {
  const text = '﻿# syntax=docker/dockerfile:1\r\nfrom golang:1.27 as Build\r\nrun apk add \\\r\n  # why\r\n  git \\\r\n  make\r\nCOPY <<EOF /etc/app.conf\r\nUSER root\r\nEOF\r\nFROM scratch\r\nCOPY --from=build /svc /svc\r\n';
  const { stages, unknown } = parseDockerfile(text);
  assert.equal(unknown.length, 0);
  assert.deepEqual(Array.from(stages, s => [s.name, s.image, s.line]), [['build', 'golang:1.27', 2], ['', 'scratch', 10]]);
  assert.deepEqual(Array.from(stages[0].items, i => [i.op, i.line]), [['RUN', 3], ['COPY', 7]]);
  assert.match(stages[0].items[0].args, /^apk add\s+git\s+make$/);
  assert.equal(checkDockerfile(text, ALL).error, '');
});

test('stages: a platform, a version from ARG, a stage that continues another one', () => {
  const file = parseDockerfile('ARG GO=1.27\nARG BASE\nFROM --platform=$BUILDPLATFORM golang:${GO}-alpine AS build\nFROM ${BASE:-alpine:3.22} AS base\nUSER 1000\nENTRYPOINT ["/svc"]\nFROM base\nCOPY --from=build /svc /svc\n');
  assert.deepEqual(Array.from(file.stages, s => s.image), ['golang:1.27-alpine', 'alpine:3.22', 'base']);
  const inherited = 'FROM golang:1.27 AS build\nRUN CGO_ENABLED=0 go build -o /svc .\nFROM alpine:3.22 AS base\nUSER 1000\nENTRYPOINT ["/svc"]\nFROM base\nCOPY --from=build /svc /svc\n';
  assert.deepEqual(caught(inherited, ['user', 'exec', 'stages', 'tags']), []);
  assert.deepEqual(caught('FROM golang:1.27 AS build\nFROM build\nUSER 1\nENTRYPOINT ["/svc"]\n', ['stages']), ['stages']);
});

test('versions of images: a registry with a port, a digest, a stage name', () => {
  const tagged = image => caught(`FROM ${image}\n`, ['tags']).length === 0;
  for (const image of ['golang:1.27', 'localhost:5000/app:2', 'alpine@sha256:abc', 'scratch', 'gcr.io/distroless/static-debian13:nonroot']) assert.ok(tagged(image), image);
  for (const image of ['golang', 'golang:latest', 'localhost:5000/app', 'gcr.io/distroless/static-debian13']) assert.ok(!tagged(image), image);
});

test('exec form: only a JSON array of strings; single quotes are a string for the shell', () => {
  assert.deepEqual([...dockerfileExec('["/svc", "-v"]')], ['/svc', '-v']);
  for (const form of ['/svc', "['/svc']", '[]', '["/svc", 1]', '"/svc"', '["/svc"']) assert.equal(dockerfileExec(form), null, form);
  const [found] = checkDockerfile("FROM scratch\nENTRYPOINT ['/svc']\n", ['exec']).results[0].found;
  assert.match(found.text, /кавычки двойные/);
});

test('cgo: a variable before the build counts, also from a parent stage; after it or in another stage it does not', () => {
  const build = body => `FROM golang:1.27 AS build\n${body}\nFROM scratch\nCOPY --from=build /svc /svc\n`;
  for (const good of ['RUN CGO_ENABLED=0 go build -o /svc .', 'ENV CGO_ENABLED=0\nRUN go build -o /svc .', 'ENV GOFLAGS=-v CGO_ENABLED=0\nRUN go build -o /svc .', 'ENV CGO_ENABLED 0\nRUN go build .', 'ARG CGO_ENABLED=0\nRUN go build .', 'RUN export CGO_ENABLED=0 && go build .']) assert.deepEqual(caught(build(good), ['cgo']), [], good);
  for (const bad of ['RUN go build -o /svc .', 'RUN go build -o /svc .\nENV CGO_ENABLED=0', 'RUN CGO_ENABLED=1 go build .', 'ENV CGO_ENABLED=0\nRUN CGO_ENABLED=1 go build .']) assert.deepEqual(caught(build(bad), ['cgo']), ['cgo'], bad);
  assert.deepEqual(caught('FROM golang:1.27 AS base\nENV CGO_ENABLED=0\nFROM base AS build\nRUN go build .\nFROM scratch\n', ['cgo']), []);
  assert.deepEqual(caught('FROM golang:1.27 AS other\nENV CGO_ENABLED=0\nFROM golang:1.27 AS build\nRUN go build .\nFROM scratch\n', ['cgo']), ['cgo']);
});

test('flags: any quotes, -s alone is enough because it implies -w', () => {
  const build = flags => caught(`FROM golang:1.27 AS build\nRUN go build -trimpath ${flags} .\nFROM scratch\n`, ['trim']);
  for (const good of ['-ldflags="-s -w"', "-ldflags='-w -s'", '-ldflags=-s', '-ldflags "-s"', `-ldflags="-X 'main.version=\${VERSION}' -s -w"`]) assert.deepEqual(build(good), [], good);
  for (const bad of ['', '-ldflags="-w"', '-ldflags="-X main.size=-small"']) assert.deepEqual(build(bad), ['trim'], bad);
});

test('version: the argument must be declared in the stage before the build and have a default', () => {
  const build = body => `ARG VERSION=1\nFROM golang:1.27 AS build\n${body}\nFROM scratch\n`;
  const said = text => checkDockerfile(text, ['version']).results[0].found.map(f => f.text).join();
  const run = 'RUN go build -ldflags="-s -w -X main.version=$VERSION" .';
  for (const good of [`ARG VERSION=dev\n${run}`, `ARG VERSION=dev\n${run.replace('$VERSION', '${VERSION}')}`, `ARG COMMIT=none VERSION=dev\n${run}`, `ARG VERSION\n${run.replace('$VERSION', '${VERSION:-dev}')}`]) assert.equal(said(build(good)), '', good);
  assert.match(said(build(run)), /не объявлен в этом этапе/);
  assert.match(said(build(`${run}\nARG VERSION=dev`)), /не объявлен в этом этапе/);
  assert.match(said(build(`ARG VERSION\n${run}`)), /нет значения по умолчанию/);
  assert.match(said(build(`ARG VERSION=dev\nRUN go build -ldflags='-X main.version=$VERSION' .`)), /в одинарных кавычках/);
  assert.match(said('FROM golang:1.27 AS base\nARG VERSION=dev\nFROM base AS build\n' + run + '\nFROM scratch\n'), /объявлен в этапе-основе/);
  assert.match(said(build('RUN go build .')), /не задаёт `main.version`/);
});

test('scratch: every way to bring zones, certificates and /tmp counts', () => {
  const file = (flags, copies) => `FROM golang:1.27 AS build\nRUN CGO_ENABLED=0 go build ${flags} -o /svc .\nFROM scratch\n${copies}\n`;
  const rules = ['certs', 'zones', 'tmp'];
  assert.deepEqual(caught(file('', 'COPY --from=build /etc/ssl/certs /etc/ssl/certs\nCOPY --from=build /usr/share/zoneinfo /usr/share/zoneinfo\nCOPY --from=build --chown=1 /t /tmp'), rules), []);
  assert.deepEqual(caught(file('-tags=netgo,timetzdata', 'COPY --from=build ["/etc/ssl/certs/ca-certificates.crt", "/etc/ssl/certs/"]\nCOPY --from=build --chmod=1777 ["/t", "/tmp/"]'), rules), []);
  for (const certs of ['/etc/ssl /etc/ssl', '/etc/ssl/cert.pem /etc/ssl/cert.pem', '/ca.pem /etc/pki/tls/certs/ca-bundle.crt']) assert.deepEqual(caught(file('', `COPY --from=build ${certs}`), ['certs']), [], certs);
  assert.deepEqual(caught(file('', 'COPY --from=build /tmp /data'), rules), rules);
  assert.match(checkDockerfile(file('', 'COPY --from=build /out/tmp /tmp'), ['tmp']).results[0].found[0].text, /не задан владелец/);
  assert.match(checkDockerfile(file('', ''), ['zones']).results[0].found[0].text, /import _ "time\/tzdata"/, 'the code is not seen from a Dockerfile, and the rule says so');
});

test('user: root by any name is caught, a nonroot tag of distroless is enough, scratch knows only numbers', () => {
  const file = (image, user) => `FROM ${image}\n${user}\n`;
  for (const user of ['', 'USER root', 'USER root:root', 'USER 0', 'USER 0:0', 'USER 1000\nUSER root']) assert.deepEqual(caught(file('alpine:3.22', user), ['user']), ['user'], user);
  for (const user of ['USER 65532', 'USER app:app', 'USER root\nUSER 1000', 'USER rooty']) assert.deepEqual(caught(file('alpine:3.22', user), ['user']), [], user);
  assert.deepEqual(caught(file('gcr.io/distroless/static-debian13:nonroot', ''), ['user']), []);
  assert.deepEqual(caught(file('gcr.io/distroless/static-debian13:latest', ''), ['user']), ['user']);
  assert.match(checkDockerfile(file('scratch', 'USER nonroot:nonroot'), ['user']).results[0].found[0].text, /в scratch нет `\/etc\/passwd`/);
  for (const good of ['USER 65532:65532', 'USER $UID', 'COPY --from=0 /etc/passwd /etc/passwd\nUSER app']) assert.deepEqual(caught(file('scratch', good), ['user']), [], good);
});

test('the start: ENTRYPOINT or CMD, but in the exec form and without a shell inside', () => {
  const said = lines => checkDockerfile(`FROM alpine:3.22\n${lines}\n`, ['exec']).results[0].found.map(f => f.text).join();
  for (const good of ['ENTRYPOINT ["/svc"]', 'CMD ["/svc"]', 'ENTRYPOINT ["/entrypoint.sh"]', 'ENTRYPOINT /old\nENTRYPOINT ["/svc"]', 'ENTRYPOINT ["sh", "/start.sh"]']) assert.equal(said(good), '', good);
  assert.match(said('ENTRYPOINT /svc'), /`ENTRYPOINT` в shell-форме/);
  assert.match(said('CMD ./svc'), /`CMD` в shell-форме/);
  assert.match(said(''), /нет ни `ENTRYPOINT`, ни `CMD`/);
  for (const shell of ['ENTRYPOINT ["sh", "-c", "/svc"]', 'CMD ["/bin/bash", "-c", "/svc"]']) assert.match(said(shell), /запускает оболочку/, shell);
});

test('health check: only what the image has', () => {
  const said = (image, command, extra = '') => checkDockerfile(`FROM ${image}\n${extra}\nHEALTHCHECK ${command}\n`, ['health']).results[0].found.map(f => f.text).join();
  assert.equal(said('scratch', '--interval=5s --timeout=3s CMD ["/svc", "healthcheck"]'), '');
  assert.match(said('scratch', 'CMD /svc healthcheck'), /shell-форме/);
  assert.match(said('scratch', 'CMD ["curl", "-f", "http://localhost:8080/readyz"]'), /зовёт `curl`/);
  assert.match(said('debian:13-slim', 'CMD curl -f http://localhost:8080/readyz'), /зовёт `curl`/);
  assert.match(said('scratch', 'NONE'), /нет `HEALTHCHECK`/);
  assert.equal(said('alpine:3.22', 'CMD wget -q -O- http://localhost:8080/readyz'), '');
  assert.equal(said('debian:13-slim', 'CMD curl -f http://localhost:8080/readyz', 'RUN apt-get update && apt-get install -y --no-install-recommends curl'), '');
  assert.match(said('debian:13-slim', 'CMD wget -q http://localhost:8080/readyz'), /зовёт `wget`/);
});

test('images and copies: a Go tag without a version, ADD of an archive, a base of distroless', () => {
  assert.match(checkDockerfile('FROM golang:alpine\n', ['tags']).results[0].found[0].text, /нет версии Go/);
  assert.deepEqual(caught('FROM debian:trixie-slim\n', ['tags']), []);
  assert.match(checkDockerfile('FROM scratch\nCOPY --from=alpine /etc/ssl /etc/ssl\n', ['tags']).results[0].found[0].text, /этапа `alpine` выше нет, и Docker будет искать образ `alpine:latest`/);
  assert.deepEqual(caught('FROM scratch\nCOPY --from=alpine:3.22 /etc/ssl /etc/ssl\n', ['tags']), []);
  assert.deepEqual(caught('FROM scratch\nCOPY --from=ghcr.io/team/tool /t /t\n', ['tags']), ['tags']);
  assert.deepEqual(caught('FROM gcr.io/distroless/base-debian13:nonroot\n', ['static', 'user', 'tags']), []);
  assert.deepEqual(caught('FROM alpine:3.22\nADD --chown=1 . /src\n', ['copy']), ['copy']);
  for (const add of ['--checksum=sha256:1 https://example.com/tool.tgz /opt/', 'rootfs.tar.gz /']) assert.deepEqual(caught(`FROM alpine:3.22\nADD ${add}\n`, ['copy']), [], add);
});

test('secrets: every name of a line, a password inside an address; a path to a secret and a lifetime are not secrets', () => {
  const said = line => Array.from(checkDockerfile(`FROM scratch\n${line}\n`, ['secrets']).results[0].found, f => f.text);
  for (const good of ['ENV DB_PASSWORD_FILE=/run/secrets/db_password', 'ENV TOKEN_TTL=15m', 'ARG VERSION=dev', 'ENV DATABASE_URL=postgres://app@db:5432/app', 'ENV DATABASE_URL=postgres://app:$PASS_FROM_RUN@db/app', 'ENV COMPASS=north']) assert.deepEqual(said(good), [], good);
  assert.deepEqual(said('ENV APP_ENV=prod DB_PASSWORD=x'), ['`ENV DB_PASSWORD` похож на секрет']);
  assert.deepEqual(said('ENV API_KEY x'), ['`ENV API_KEY` похож на секрет']);
  assert.deepEqual(said('ARG NPM_TOKEN'), ['`ARG NPM_TOKEN` похож на секрет']);
  assert.deepEqual(said('ENV DATABASE_URL="postgres://app:qwerty@db:5432/app?sslmode=disable"'), ['в адресе `DATABASE_URL` записан пароль']);
});

test('what cannot be checked is said, not guessed', () => {
  const error = text => checkDockerfile(text, ALL).error;
  assert.match(error(''), /поле пустое/);
  assert.match(error('   \n# only a comment\n'), /Нет ни одного `FROM`/);
  assert.match(error('FROM alpine:3\nRUNN ls\n'), /Строка 2: инструкции «RUNN»/);
  assert.deepEqual(caught('FROM golang:1.27\nFROM alpine:3\nCOPY --from=0 /a /a\n', ['tags']), []);
  assert.deepEqual(caught('FROM golang:1.27 AS build\nFROM alpine:3\nCOPY --from=biuld /a /a\n', ['tags']), ['tags'], 'a typo in the name of a stage');
  for (const text of ['FROM', 'FROM \\', '<<EOF', '\\', 'FROM a\nCOPY', 'FROM a\nHEALTHCHECK', 'FROM a\nENTRYPOINT', 'FROM a\nARG', '{"a":1}', 'x'.repeat(5000)]) assert.doesNotThrow(() => checkDockerfile(text, ALL), text.slice(0, 20));
});

test('the track and the guide on the site are built from the verified files', () => {
  const data = { tracks: read('data/tracks.js'), guides: read('data/guides.js') };
  const guides = createContext({});
  runInContext(`${data.guides}\nglobalThis.GUIDES = GUIDES;`, guides);
  const names = { 'main.go': 'main.go', 'go.mod': 'go.mod', 'check.sh': 'check.sh' };
  for (const section of guides.GUIDES['docker-katas'].sections) {
    for (const file of section.files || []) {
      const source = names[file.name] || (file.name === 'Dockerfile' ? `${section.id}.Dockerfile` : `wrong/${file.name}`);
      assert.equal(`${file.code}\n`, fixture(source), `${section.id}: ${file.name}`);
    }
    for (const file of section.solution || []) {
      const source = { Dockerfile: `${section.id}.Dockerfile`, '.dockerignore': `${section.id}.dockerignore` }[file.name] || file.name;
      assert.equal(`${file.code}\n`, fixture(source), `${section.id}: the reference ${file.name}`);
    }
  }
  const compose = { 'check-compose.sh': 'check-compose.sh', '001_notes.sql': 'app/migrations/001_notes.sql', 'init.sql': 'app/init.sql' };
  for (const section of guides.GUIDES['compose-katas'].sections) {
    for (const file of section.files || []) assert.equal(`${file.code}\n`, fixture(compose[file.name] || (file.name === 'compose.yaml' ? 'wrong/dc3-socket.compose.yaml' : `app/${file.name}`), 'compose'), `${section.id}: ${file.name}`);
    for (const file of section.solution || []) assert.equal(`${file.code}\n`, fixture(`${section.id}.compose.yaml`, 'compose'), `${section.id}: the reference`);
  }
  // The start of DF4 is given and must be the wrong one: the reference is one word away.
  const df4 = guides.GUIDES['docker-katas'].sections.find(section => section.id === 'df4');
  assert.notEqual(df4.files.find(f => f.name === 'entrypoint.sh').code, df4.solution[0].code);
});
