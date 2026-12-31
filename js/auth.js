// Вход через Google (Cognito, Authorization Code + PKCE), запросы к API и синхронизация прогресса.
//
// Токены живут только в памяти вкладки: после перезагрузки страницы снова нажимаешь «Войти»
// (Google обычно пускает без пароля). На время перехода к Google в sessionStorage лежат только
// одноразовые state и code_verifier и маршрут, куда вернуться, — без них код входа не обменять.
// Без входа сайт работает как раньше, на localStorage.

const AUTH_PENDING_KEY = "go_prep_auth_pending_v1";
const AUTH_RESUME_KEY = "go_prep_auth_resume_v1";
// Не секрет: «в прошлый раз входил». По нему при новом открытии сайт сам проходит вход
// (Cognito и Google помнят сессию, обычно без единого клика). Одна попытка на вкладку.
const AUTH_HINT_KEY = "go_prep_signed_in_v1";
const AUTH_TRIED_KEY = "go_prep_auth_tried_v1";
const SYNC_PREFIX = "go_prep_";
// Не синхронизируем служебные ключи входа и черновики практикума (они в sessionStorage).
// Голос озвучки — настройка этого устройства, а не прогресс: не синхронизируется.
// Голос и текущее занятие — настройки этого браузера, на другие устройства не переносятся.
const SYNC_EXCLUDE = new Set([AUTH_PENDING_KEY, AUTH_RESUME_KEY, AUTH_HINT_KEY, AUTH_TRIED_KEY, "go_prep_tts_voice_v1", "go_prep_session_v1"]);
const SYNC_INTERVAL_MS = 5000;
// Повтор начальной сверки после сбоя: 5 с, 15 с, минута, дальше раз в 5 минут.
const SYNC_RETRY_MS = [5000, 15000, 60000, 300000];

// phase: "start" — нужна начальная сверка (серверная версия не прочитана или устарела), отправлять нельзя;
// "busy" — идёт запрос к серверу, вторую сверку не начинать; "ready" — сверено, изменения уходят по таймеру.
const authState = {
  accessToken: null,
  refreshToken: null,
  expiresAt: 0,
  email: "",
  sync: { version: 0, last: null, phase: "start", failures: 0, retryTimer: null, status: "", kind: "", retry: false }
};

class AuthRequiredError extends Error {}

// Должен совпадать с адресом возврата в Cognito: …/golang-interview-prep/ (без index.html).
function authRedirectUri() {
  return window.location.origin + window.location.pathname.replace(/index\.html$/, "");
}

function authBase64Url(bytes) {
  let s = "";
  new Uint8Array(bytes).forEach(b => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function authRandom(n) {
  return authBase64Url(crypto.getRandomValues(new Uint8Array(n)));
}

function authSession(key, value) {
  try {
    if (value === undefined) return sessionStorage.getItem(key);
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch {
    return null;
  }
  return null;
}

function authIsSignedIn() {
  return Boolean(authState.accessToken);
}

// Переход на страницу входа Google через Cognito. route — куда вернуться после входа.
async function authSignIn(route) {
  const verifier = authRandom(48);
  const challenge = authBase64Url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  const state = authRandom(24);
  authSession(AUTH_PENDING_KEY, JSON.stringify({ state, verifier, route: route || window.location.hash || "" }));
  const params = new URLSearchParams({
    response_type: "code",
    client_id: BACKEND.clientId,
    redirect_uri: authRedirectUri(),
    scope: "openid email profile",
    identity_provider: "Google",
    code_challenge: challenge,
    code_challenge_method: "S256",
    state
  });
  window.location.assign(`${BACKEND.authDomain}/oauth2/authorize?${params}`);
}

function authHint(on) {
  try {
    if (on) localStorage.setItem(AUTH_HINT_KEY, "1");
    else localStorage.removeItem(AUTH_HINT_KEY);
  } catch {
    // без хранилища просто не будет автоматического входа
  }
}

function authHasHint() {
  try {
    return localStorage.getItem(AUTH_HINT_KEY) === "1";
  } catch {
    return false;
  }
}

function authSignOut() {
  authState.accessToken = authState.refreshToken = null;
  authHint(false);
  const params = new URLSearchParams({ client_id: BACKEND.clientId, logout_uri: authRedirectUri() });
  window.location.assign(`${BACKEND.authDomain}/logout?${params}`);
}

function authReadIdToken(idToken) {
  try {
    const payload = atob(idToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(payload, c => c.charCodeAt(0))));
  } catch {
    return {};
  }
}

async function authToken(body) {
  const resp = await fetch(`${BACKEND.authDomain}/oauth2/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: BACKEND.clientId, ...body })
  });
  if (!resp.ok) throw new Error(`вход: ${resp.status}`);
  const t = await resp.json();
  authState.accessToken = t.access_token;
  if (t.refresh_token) authState.refreshToken = t.refresh_token;
  authState.expiresAt = Date.now() + (t.expires_in || 3600) * 1000;
  if (t.id_token) authState.email = authReadIdToken(t.id_token).email || "";
}

// Возврат с Google: ?code=…&state=… → токены; адрес очищается, маршрут после # восстанавливается.
async function authHandleRedirect() {
  const query = new URLSearchParams(window.location.search);
  const pendingRaw = authSession(AUTH_PENDING_KEY);
  if (!query.has("code") && !query.has("error")) return false;
  authSession(AUTH_PENDING_KEY, null);
  let pending = null;
  try {
    pending = JSON.parse(pendingRaw || "null");
  } catch {
    pending = null;
  }
  history.replaceState(null, "", window.location.pathname + ((pending && pending.route) || window.location.hash || ""));
  window.dispatchEvent(new HashChangeEvent("hashchange"));
  if (query.has("error")) {
    authHint(false);
    authSetStatus(`Вход не удался: ${query.get("error_description") || query.get("error")}`, "warn");
    return false;
  }
  if (!pending || pending.state !== query.get("state")) {
    authSetStatus("Вход не удался: ответ не от нашего запроса. Попробуй ещё раз.", "warn");
    return false;
  }
  try {
    await authToken({ grant_type: "authorization_code", code: query.get("code"), redirect_uri: authRedirectUri(), code_verifier: pending.verifier });
    authHint(true);
    authSession(AUTH_TRIED_KEY, null); // удалось — при следующей перезагрузке снова войти сам
    return true;
  } catch (e) {
    authSetStatus(`Вход не удался (${e.message}). Попробуй ещё раз.`, "warn");
    return false;
  }
}

// Запрос к API с токеном. Бросает AuthRequiredError, если нужно войти.
async function apiFetch(path, options = {}) {
  if (!authState.accessToken) throw new AuthRequiredError("нужно войти");
  if (Date.now() > authState.expiresAt - 60000 && authState.refreshToken) {
    try {
      await authToken({ grant_type: "refresh_token", refresh_token: authState.refreshToken });
    } catch {
      authState.accessToken = null;
      authRender();
      throw new AuthRequiredError("сессия истекла");
    }
  }
  const resp = await fetch(BACKEND.apiUrl + path, {
    ...options,
    headers: { ...(options.headers || {}), authorization: `Bearer ${authState.accessToken}`, "content-type": "application/json" }
  });
  if (resp.status === 401) {
    authState.accessToken = null;
    authRender();
    throw new AuthRequiredError("сессия истекла");
  }
  return resp;
}

// --- Без входа сайт только для чтения: отметки прогресса и проверка — после входа.

// true, если можно менять прогресс. Если бэкенд не подключён (нет config.js), сайт работает как раньше.
function siteCanEdit() {
  return typeof BACKEND === "undefined" || authIsSignedIn();
}

// Показать, что для действия нужен вход, с кнопкой входа рядом.
function siteNeedSignIn(what) {
  const box = document.getElementById("signin-notice");
  if (!box) return;
  const button = authButton("Войти через Google", () => authSignIn());
  const close = authEl("button", { type: "button", className: "signin-notice-close", "aria-label": "Закрыть подсказку", text: "✕" });
  close.addEventListener("click", () => box.classList.add("hidden"));
  box.replaceChildren(authEl("span", { text: `Без входа сайт работает только на чтение. ${what || "Чтобы отмечать прогресс"}, войди через Google.` }), button, close);
  box.classList.remove("hidden");
  // Подсказка всплывает поверх страницы: место, где нажали, остаётся на экране.
  button.focus({ preventScroll: true });
}

// --- Синхронизация прогресса: все ключи go_prep_* из localStorage одним объектом.

// Что лежит в localStorage.
function syncStored() {
  const out = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(SYNC_PREFIX) || SYNC_EXCLUDE.has(key)) continue;
      out[key] = localStorage.getItem(key);
    }
  } catch {
    return null;
  }
  return out;
}

// Что видит пользователь: сохранённое и поверх него несохранённые правки (pending-store.js). Его отправляем на сервер
// и с ним сравниваем ответ, иначе отметка, которую браузер не дал записать, пропала бы при слиянии.
function syncSnapshot() {
  const stored = syncStored();
  return stored && { ...stored, ...pendingSnapshot() };
}

// Записать снимок в этот браузер; replace — ключи, которых в снимке нет, удалить (замена целиком).
// Записанный или удалённый ключ больше не держит несохранённых правок: они уже вошли в снимок или заменены им.
function syncWrite(snapshot, replace) {
  try {
    if (replace) {
      Object.keys(syncSnapshot() || {}).filter(k => !(k in snapshot)).forEach(k => {
        localStorage.removeItem(k);
        pendingForget(k);
      });
    }
    for (const [k, v] of Object.entries(snapshot)) {
      localStorage.setItem(k, v);
      pendingForget(k);
    }
  } catch {
    return false;
  }
  return syncSame(syncStored(), snapshot);
}

// Прогресс в браузере заменён: разделы перечитывают его так же, как после записи из другой вкладки.
function syncShowStored() {
  window.dispatchEvent(new StorageEvent("storage", { key: null, storageArea: localStorage }));
}

function syncSame(a, b) {
  const ka = Object.keys(a || {}).sort();
  const kb = Object.keys(b || {}).sort();
  return ka.length === kb.length && ka.every((k, i) => k === kb[i] && a[k] === b[k]);
}

async function syncPush(snapshot, version) {
  const resp = await apiFetch("/progress", { method: "PUT", body: JSON.stringify({ version, progress: snapshot }) });
  if (resp.status === 409) return { conflict: true };
  if (!resp.ok) throw new Error(`сохранение: ${resp.status}`);
  const body = await resp.json();
  authState.sync.version = body.version;
  authState.sync.last = snapshot;
  return { conflict: false };
}

// Начальная сверка: сначала прочитать серверную версию, только потом что-то отправлять. Одна за раз.
// Решение — по тому, что видно после ответа: отметка, сделанная во время запроса, в нём уже есть.
async function syncStart() {
  const sync = authState.sync;
  if (sync.phase === "busy") return;
  clearTimeout(sync.retryTimer);
  sync.retryTimer = null;
  sync.phase = "busy";
  authSetStatus("Сверяю прогресс с сервером…", "busy", sync.failures > 0);
  const before = syncSnapshot() || {};
  let server;
  try {
    const resp = await apiFetch("/progress");
    if (!resp.ok) throw new Error(`загрузка: ${resp.status}`);
    server = await resp.json();
  } catch (e) {
    syncFailed(`Прогресс не сверен: ${e.message}.`, e);
    return;
  }
  const local = syncSnapshot() || {};
  if (!server.progress) {
    await syncPushReport(local, 0, "Прогресс этого браузера сохранён на сервере.");
    return;
  }
  sync.version = server.version;
  if (syncSame(local, server.progress)) {
    sync.last = local;
    syncReady("Прогресс совпадает с сервером.");
    return;
  }
  // Новое устройство: своих отметок нет — спрашивать нечего, берём серверные.
  if (!Object.keys(local).length) {
    syncTakeServer(server);
    return;
  }
  // Свои отметки появились только во время запроса — других на этом устройстве нет: объединить без вопроса.
  if (!Object.keys(before).length) {
    await syncMerge(server);
    return;
  }
  sync.phase = "start"; // ждём выбора пользователя
  syncAskWhich(server);
}

function syncReady(text) {
  authState.sync.phase = "ready";
  authState.sync.failures = 0;
  authSetStatus(text, "ok");
}

// Сверка не удалась: снова «нужна сверка», повтор с растущей задержкой и кнопка «Повторить» у статуса.
// Без входа повторять нечем — после входа страница всё равно начнёт сверку заново.
function syncFailed(text, error) {
  const sync = authState.sync;
  sync.phase = "start";
  if (error instanceof AuthRequiredError || !authIsSignedIn()) {
    authSetStatus(`${text} Войди снова.`, "warn");
    return;
  }
  const delay = SYNC_RETRY_MS[Math.min(sync.failures, SYNC_RETRY_MS.length - 1)];
  sync.failures++;
  clearTimeout(sync.retryTimer);
  sync.retryTimer = setTimeout(syncStart, delay);
  authSetStatus(`${text} Повторю через ${delay < 60000 ? `${delay / 1000} с` : `${delay / 60000} мин`}.`, "warn", true);
}

// Заменить прогресс этого браузера серверным, вместе с несохранёнными правками, и перезагрузить страницу: так его
// подхватят все разделы. Не записалось — страница не перезагружается, несохранённое остаётся.
function syncTakeServer(server) {
  if (!syncWrite(server.progress, true)) {
    syncFailed("Не удалось записать прогресс в этот браузер.");
    return;
  }
  authSession(AUTH_RESUME_KEY, "1"); // после перезагрузки вход восстановится сам
  window.location.reload();
}

// Отправка в ходе начальной сверки — только с версией, прочитанной с сервера.
async function syncPushReport(snapshot, version, done) {
  authState.sync.phase = "busy";
  try {
    const r = await syncPush(snapshot, version);
    if (r.conflict) {
      authState.sync.phase = "start";
      await syncStart();
      return;
    }
    syncReady(done);
  } catch (e) {
    syncFailed(`Не сохранилось: ${e.message}.`, e);
  }
}

// Объединить прогресс этого браузера и сервера (js/progress-merge.js) и отправить на сервер. То, что изменилось
// во время отправки, накладывается поверх результата и уходит следующим тиком: sync.last — уже отправленное.
// Страница не перезагружается — перезагрузка снесла бы несохранённое; разделы перечитывают прогресс на месте.
async function syncMerge(server) {
  authState.sync.phase = "busy";
  const merged = mergeProgressSnapshots(syncSnapshot() || {}, server.progress);
  try {
    const r = await syncPush(merged, server.version);
    if (r.conflict) {
      authState.sync.phase = "start";
      await syncStart();
      return;
    }
  } catch (e) {
    syncFailed(`Не объединилось: ${e.message}.`, e);
    return;
  }
  const written = syncWrite(mergeProgressSnapshots(syncSnapshot() || {}, merged));
  syncShowStored();
  if (!written) {
    syncFailed("Не удалось записать прогресс в этот браузер.");
    return;
  }
  syncReady("Прогресс объединён с сервером.");
}

// Прогресс на сервере и в браузере разный: объединить или оставить одну сторону целиком — выбирает пользователь.
function syncAskWhich(server) {
  const panel = document.getElementById("sync-choice");
  if (!panel) return;
  const when = server.updatedAt ? new Date(server.updatedAt).toLocaleString("ru-RU") : "раньше";
  const buttons = [];
  if (typeof mergeProgressSnapshots === "function") buttons.push(authButton("Объединить (рекомендуется)", () => { panel.classList.add("hidden"); syncMerge(server); }));
  buttons.push(
    authButton("Взять с сервера — заменит этот браузер", () => { panel.classList.add("hidden"); syncTakeServer(server); }),
    authButton("Оставить этот браузер — заменит сервер", async () => {
      panel.classList.add("hidden");
      await syncPushReport(syncSnapshot() || {}, server.version, "Прогресс этого браузера сохранён на сервере.");
    })
  );
  panel.replaceChildren(
    authEl("p", { text: `На сервере сохранён другой прогресс (${when}). «Объединить» сохранит отметки и попытки с обоих устройств; снятая на одном из них отметка вернётся, а при той же дате старта плана — и снятая неделя паузы.` }),
    ...buttons
  );
  panel.classList.remove("hidden");
  panel.querySelector("button").focus();
  authSetStatus("Выбери, какой прогресс оставить.", "warn");
}

// Раз в несколько секунд и при уходе со страницы — отправить изменения. Только после начальной сверки.
async function syncTick() {
  const sync = authState.sync;
  if (sync.phase !== "ready" || !authIsSignedIn()) return;
  const now = syncSnapshot();
  if (!now || syncSame(now, sync.last)) return;
  sync.phase = "busy";
  try {
    const r = await syncPush(now, sync.version);
    if (r.conflict) {
      sync.phase = "start";
      await syncStart();
      return;
    }
    authSetStatus(`Сохранено на сервере в ${new Date().toLocaleTimeString("ru-RU")}.`, "ok");
  } catch (e) {
    authSetStatus(`Не сохранилось: ${e.message}. Повторю позже.`, "warn");
  }
  sync.phase = "ready";
}

// --- Шапка: «Войти через Google» или почта и «Выйти», строка состояния.

function authEl(tag, attrs, children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "text") node.textContent = v;
    else if (k === "className") node.className = v;
    else node.setAttribute(k, v);
  }
  [].concat(children || []).forEach(c => node.append(c));
  return node;
}

function authButton(text, onClick) {
  const b = authEl("button", { type: "button", className: "btn btn-sm", text });
  b.addEventListener("click", onClick);
  return b;
}

// kind: ok | busy | warn. В шапке — точка и короткая подпись, полный текст — во всплывающей
// подсказке и в role="status" для читалки. retry — показать «Повторить» (сверка не удалась).
const AUTH_STATUS_LABEL = { ok: "сохранено", busy: "синхронизация…", warn: "не сохранено" };

function authSetStatus(text, kind = "ok", retry = false) {
  authState.sync.status = text;
  authState.sync.kind = kind;
  authState.sync.retry = retry;
  const s = document.getElementById("account-status");
  if (!s) return;
  s.hidden = false;
  s.dataset.kind = kind;
  s.title = text;
  s.querySelector(".account-status-label").textContent = AUTH_STATUS_LABEL[kind] || "";
  s.querySelector(".visually-hidden").textContent = text;
  const button = document.getElementById("account-retry");
  if (!button) return;
  // Кнопка пропадает, когда сверка удалась: фокус с неё — на соседнюю «Выйти», а не в начало страницы.
  if (!retry && document.activeElement === button) document.querySelector("#account .account-signout")?.focus();
  button.hidden = !retry;
  button.closest(".account-chip")?.classList.toggle("account-chip-retry", retry); // на телефоне вместо аватара
}

// Простая иконка «войти»: стрелка в дверной проём (своя, не логотип).
function authSignInIcon() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "account-icon");
  for (const d of ["M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4", "M10 16l4-4-4-4", "M14 12H4"]) {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", d);
    svg.append(path);
  }
  return svg;
}

function authRender() {
  const box = document.getElementById("account");
  if (!box) return;
  const status = authEl("span", { id: "account-status", className: "account-status" }, [
    authEl("span", { className: "account-dot", "aria-hidden": "true" }),
    authEl("span", { className: "account-status-label", "aria-hidden": "true" }),
    authEl("span", { className: "visually-hidden", role: "status" })
  ]);
  if (authIsSignedIn()) {
    const email = authState.email || "Вход выполнен";
    const out = authEl("button", { type: "button", className: "account-signout", text: "Выйти" });
    out.addEventListener("click", authSignOut);
    const retry = authEl("button", { type: "button", id: "account-retry", className: "account-retry", "aria-label": "Повторить сверку прогресса" }, [
      authEl("span", { className: "account-retry-icon", "aria-hidden": "true", text: "↻" }),
      authEl("span", { className: "account-retry-text", text: "Повторить" })
    ]);
    retry.hidden = true;
    retry.addEventListener("click", () => syncStart());
    box.replaceChildren(authEl("div", { className: "account-chip" }, [
      authEl("span", { className: "account-avatar", "aria-hidden": "true", text: email.charAt(0).toUpperCase() }),
      authEl("span", { className: "account-email", title: email, text: email }),
      status,
      retry,
      out
    ]));
  } else {
    const signIn = authEl("button", { type: "button", className: "account-signin", "aria-label": "Войти через Google" }, [authSignInIcon(), authEl("span", { className: "account-signin-full", text: "Войти через Google" }), authEl("span", { className: "account-signin-short", text: "Войти" })]);
    signIn.addEventListener("click", () => authSignIn());
    box.replaceChildren(signIn, status);
  }
  if (authState.sync.status) authSetStatus(authState.sync.status, authState.sync.kind, authState.sync.retry);
  else status.hidden = true;
  document.documentElement.dataset.auth = authIsSignedIn() ? "in" : "out";
  if (authIsSignedIn()) document.getElementById("signin-notice")?.classList.add("hidden");
  document.dispatchEvent(new CustomEvent("auth-changed"));
}

async function authInit() {
  if (typeof BACKEND === "undefined") return;
  authRender();
  const signedIn = await authHandleRedirect();
  if (!signedIn && authSession(AUTH_RESUME_KEY)) {
    authSession(AUTH_RESUME_KEY, null);
    authSignIn();
    return;
  }
  // Входил раньше — войти снова сам, один раз на вкладку (если не вышло, остаёмся в режиме чтения).
  if (!signedIn && authHasHint() && !authSession(AUTH_TRIED_KEY) && !new URLSearchParams(window.location.search).has("error")) {
    authSession(AUTH_TRIED_KEY, "1");
    authSignIn();
    return;
  }
  authRender();
  if (signedIn) {
    await syncStart();
    setInterval(syncTick, SYNC_INTERVAL_MS);
    document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && syncTick());
  }
}

document.addEventListener("DOMContentLoaded", authInit);
