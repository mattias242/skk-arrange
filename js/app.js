{
/* ---------- Hjälpare ---------- */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const C = window.Core;
const { parseD, addD, diffD, pct, PHASE, CLUB } = C;
const today = () => C.startOfDay(new Date());
const fmtD = d => d.toLocaleDateString("sv-SE", { day: "numeric", month: "short", year: d.getFullYear() !== today().getFullYear() ? "numeric" : undefined });
const fmtT = C.fmtT;
const isoLocal = C.isoDate;

const ROLE = Object.fromEntries(ROLES.map(r => [r.id, r]));
const roleName = id => (id === "all" ? "Alla" : ROLE[id] ? ROLE[id].name : "Övrig");
const ALL = C.buildTasks(ROLES, TASKS);
const KIND = Object.fromEntries(KINDS.map(k => [k.id, k]));
const kindNow = () => KIND[C.kindOf(S.ev)];
const dayWord = () => (C.kindOf(S.ev) === "utst" ? "utställningen" : C.kindOf(S.ev) === "rally" ? "tävlingen" : "provet");
const myRoles = () => C.rolesOf(S.me);
const myRole = () => myRoles()[0] || "ovr";
const usedRoles = () => C.usedRoles(ROLES, S.ev);
const roleChecks = (list, ids) => list.map(r => `<label class="chk"><input type="checkbox" value="${r.id}"${ids.includes(r.id) ? " checked" : ""}> ${esc(r.name)}</label>`).join("");
const checkedIn = sel => $$(sel + " input:checked").map(i => i.value);

/* ---------- Tillstånd ---------- */
const S = { events: [], ev: null, checks: {}, msgs: [], log: [], aar: [], people: [], answers: [], me: Store.pref("me") || null };
let unsubs = [];
let msgsLoaded = false;

const applies = (t, ev) => C.applies(t, ev);
const chk = t => S.checks[t.id] || {};
const dueOf = t => C.dueOf(t, S.ev);
const stats = list => C.stats(list, S.checks);
const ctx = () => ({ ev: S.ev, checks: S.checks, log: S.log, aar: S.aar, all: ALL, roles: ROLES, logKinds: LOGKINDS, today: today(), aiText: lastAi });

/* ---------- Router ---------- */
const VIEWS = ["oversikt", "listor", "dag", "dokument", "aar"];
function route() {
  const h = (location.hash || "").slice(1);
  const v = VIEWS.includes(h) ? h : "oversikt";
  $$("section.view").forEach(s => s.classList.toggle("on", s.id === v));
  $$("nav.tabs a").forEach(a => a.setAttribute("aria-current", a.getAttribute("href") === "#" + v ? "page" : "false"));
  if (v === "dag") markSeen();
  render();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

/* ---------- Rendering ---------- */
function render() {
  renderTop();
  if (!S.ev) { renderNoEvent(); return; }
  const v = $("section.view.on");
  if (!v) return;
  ({ oversikt: renderOverview, listor: renderLists, dag: renderDay, dokument: renderDocs, aar: renderAar })[v.id]();
  renderBadge();
}

function renderTop() {
  $("#evname").textContent = S.ev ? S.ev.name : "Inget arrangemang valt";
  const d = S.ev && parseD(S.ev.date);
  $("#evmeta").textContent = S.ev ? [d ? fmtD(d) : "", S.ev.place, C.kindOf(S.ev) === "utst" ? CLUB[S.ev.clubType] : kindNow().name].filter(Boolean).join(" · ") : "";
  $("#whoBtn").textContent = S.me ? S.me.name + " · " + roleName(myRole()) + (myRoles().length > 1 ? " +" + (myRoles().length - 1) : "") : "Vem är du?";
  $("#mode").textContent = Store.mode === "local" ? "Sparas bara på den här enheten" : "Delad med alla funktionärer";
  $("#rowonly").hidden = Store.canWrite;
}

function renderNoEvent() {
  const v = $("section.view.on");
  if (!v) return;
  if (S.loading) { v.innerHTML = `<p class="empty">Hämtar arrangemang…</p>`; return; }
  v.innerHTML = `<div class="empty"><h2>Skapa ert arrangemang</h2><p>Välj typ av arrangemang (utställning, rallylydnad, apporteringsprov eller working test) och ange datum och plats, så räknas alla checklistor ut från dagen.</p><button class="btn" data-act="newEvent">Nytt arrangemang</button></div>`;
}

function rosette(p, label, sub) {
  const col = p >= 80 ? "#2f5bea" : p >= 50 ? "#f2b134" : "#e2384f";
  const petals = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2, x = 100 + Math.cos(a) * 70, y = 92 + Math.sin(a) * 70;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="21" fill="${col}" opacity="${i % 2 ? 0.85 : 1}"/>`;
  }).join("");
  const C = 2 * Math.PI * 52, off = C * (1 - p / 100);
  return `<svg viewBox="0 0 200 250" role="img" aria-label="${esc(label)} ${p} procent">
    <polygon points="72,120 50,246 72,232 92,246 100,130" fill="${col}" opacity=".8"/>
    <polygon points="128,120 150,246 128,232 108,246 100,130" fill="${col}" opacity=".65"/>
    ${petals}
    <circle cx="100" cy="92" r="64" fill="#fff"/>
    <circle cx="100" cy="92" r="52" fill="none" stroke="#e4e8f5" stroke-width="10"/>
    <circle cx="100" cy="92" r="52" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 100 92)"/>
    <text x="100" y="98" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="800" font-size="34" fill="#12235a">${p}%</text>
    <text x="100" y="118" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" fill="#566083">${esc(sub)}</text>
  </svg>`;
}

function renderOverview() {
  const v = $("#oversikt");
  const R = C.readiness(ctx());
  const { phase, head, after, daysLeft: left, overdue: od, soon, kravLeft: krav } = R;
  const [f, u, e] = [phase.f, phase.u, phase.e];
  const when = left == null ? "" : left > 0 ? `${left} dagar kvar` : left === 0 ? "Arrangemangsdag i dag" : `${-left} dagar sedan ${dayWord()}`;
  const verdict = head.p >= 90 ? "Ni är redo." : head.p >= 70 ? "Nästan redo, några saker kvar." : head.p >= 40 ? "På god väg, men mycket kvar." : "Långt kvar till redo.";
  const roleRows = R.byRole.map(x => ({ r: ROLE[x.role], s: after ? x.total : x.before })).filter(x => x.s.n).sort((a, b) => a.s.p - b.s.p);
  v.innerHTML = `
  <div class="hero">
    ${rosette(head.p, "Beredskap", after ? "totalt klart" : "redo före")}
    <div>
      <div class="small" style="opacity:.8">${esc(when)}</div>
      <h1>${esc(verdict)}</h1>
      <p style="opacity:.9">${head.done} av ${head.n} uppgifter ${after ? "är klara totalt" : "inför " + dayWord() + " är klara"}. Rosetten blir blå när ni når 80 %.</p>
      <div class="kpis">
        <div><b>${od.length}</b><span>försenade</span></div>
        <div><b>${krav}</b><span>regelkrav kvar före</span></div>
        <div><b>${soon.length}</b><span>förfaller inom 14 d</span></div>
      </div>
    </div>
  </div>
  <div class="phases">
    ${[["f", f], ["u", u], ["e", e]].map(([k, s]) => `<a class="card" href="#listor" data-phase="${k}" style="text-decoration:none;color:inherit"><span class="small muted">${PHASE[k]}</span><b>${s.p}%</b><span class="small muted">${s.done}/${s.n}</span></a>`).join("")}
  </div>
  <div class="grid2">
    <div>
      <h2>Per roll</h2>
      <p class="small muted">${after ? "Alla faser" : "Uppgifter före " + dayWord()}, lägst först. Tryck för att se rollens lista.</p>
      <div class="bars">${roleRows.map(({ r, s }) => `<button class="bar" data-role="${r.id}"><span>${esc(r.name)}</span><span class="tr"><i style="width:${s.p}%;background:${s.p >= 80 ? "var(--blue)" : s.p >= 50 ? "var(--gold)" : "var(--red)"}"></i></span><b>${s.p}%</b></button>`).join("")}</div>
    </div>
    <div>
      <h2>Försenat</h2>
      ${od.length ? `<ul class="tl">${od.slice(0, 8).map(taskRow).join("")}</ul>${od.length > 8 ? `<p class="small muted">och ${od.length - 8} till.</p>` : ""}` : `<p class="muted">Inget är försenat.</p>`}
      <h2 style="margin-top:20px">De närmaste 14 dagarna</h2>
      ${soon.length ? `<ul class="tl">${soon.slice(0, 8).map(taskRow).join("")}</ul>` : `<p class="muted">Inget förfaller de närmaste två veckorna.</p>`}
    </div>
  </div>`;
}

function dueChip(t) {
  if (chk(t).done) return "";
  if (t.ph === "u") return `<span class="pill blue">På dagen</span>`;
  const d = dueOf(t);
  if (!d) return "";
  const n = diffD(d, today());
  if (n < 0) return `<span class="pill red">Försenad ${-n} d</span>`;
  if (n === 0) return `<span class="pill gold">I dag</span>`;
  if (n <= 14) return `<span class="pill gold">Om ${n} d</span>`;
  return `<span class="pill">${esc(fmtD(d))}</span>`;
}
function taskRow(t, showRole = true) {
  const c = chk(t);
  return `<li class="task${c.done ? " done" : ""}${c.na ? " na" : ""}" data-id="${t.id}">
    <button class="ck" data-act="toggle" aria-label="${c.done ? "Markera som ej klar" : "Markera som klar"}"><span></span></button>
    <div class="tx">${esc(t.text)}</div>
    <button class="more" data-act="taskMenu" aria-label="Mer om uppgiften">⋯</button>
    <div class="meta">${dueChip(t)}${t.fl.includes("k") ? `<span class="pill">Regelkrav</span>` : ""}${showRole ? `<span>${esc(roleName(t.role))}</span>` : ""}${c.na ? `<span class="pill">Ej aktuell</span>` : ""}${c.done && c.by ? `<span>✓ ${esc(c.by)} ${c.at ? esc(fmtT(c.at)) : ""}</span>` : ""}</div>
    ${c.note ? `<div class="note small muted">${esc(c.note)}</div>` : ""}
  </li>`;
}

let LF = { role: null, ph: "f", showDone: true };
function renderLists() {
  const v = $("#listor");
  const mine = myRoles().filter(id => usedRoles().some(r => r.id === id));
  if (LF.role == null) LF.role = mine.length > 1 ? "mine" : mine[0] || "all";
  if (LF.role === "mine" && mine.length < 2) LF.role = mine[0] || "all";
  if (LF.role !== "all" && LF.role !== "mine" && !usedRoles().some(r => r.id === LF.role)) LF.role = "all";
  const roleOk = t => LF.role === "all" || (LF.role === "mine" ? mine.includes(t.role) : t.role === LF.role);
  const many = LF.role === "all" || LF.role === "mine";
  const list = ALL.filter(t => applies(t, S.ev) && t.ph === LF.ph && roleOk(t) && (LF.showDone || !chk(t).done));
  list.sort((a, b) => (a.days == null ? 0 : a.days) - (b.days == null ? 0 : b.days));
  const groups = many ? usedRoles().map(r => [r, list.filter(t => t.role === r.id)]).filter(g => g[1].length) : [[ROLE[LF.role], list]];
  const s = stats(ALL.filter(t => applies(t, S.ev) && !chk(t).na && t.ph === LF.ph && roleOk(t)));
  v.innerHTML = `
    <h1>Checklistor</h1>
    <div class="filters">
      <select id="lfRole" aria-label="Roll"><option value="all">Alla roller</option>${mine.length > 1 ? `<option value="mine"${LF.role === "mine" ? " selected" : ""}>Mina roller</option>` : ""}${usedRoles().map(r => `<option value="${r.id}"${r.id === LF.role ? " selected" : ""}>${esc(r.name)}</option>`).join("")}</select>
      <div class="seg" role="group" aria-label="Fas">${Object.keys(PHASE).map(k => `<button data-ph="${k}" aria-pressed="${LF.ph === k}">${PHASE[k]}</button>`).join("")}</div>
      <div class="row"><span class="muted small">${s.done} av ${s.n} klara (${s.p} %)</span><label class="small" style="margin:0 0 0 auto;display:flex;gap:6px;align-items:center;font-weight:500"><input type="checkbox" id="lfDone" style="width:auto"${LF.showDone ? " checked" : ""}> Visa klara</label></div>
    </div>
    ${!many ? `<p class="muted">${esc(ROLE[LF.role].desc)}</p>` : ""}
    ${groups.map(([r, ts]) => `${many ? `<div class="grp"><h3>${esc(r.name)}</h3><span class="small muted">${stats(ts.filter(t => !chk(t).na)).p}%</span></div>` : ""}<ul class="tl">${ts.map(t => taskRow(t, false)).join("")}</ul>`).join("") || `<p class="empty">Inga uppgifter här.</p>`}
    <p class="small muted" style="margin-top:20px">Uppgifterna bygger på <a href="${kindNow().src}">${esc(kindNow().srcName)}</a>. Uppgifter som inte gäller ert arrangemang är dolda.</p>`;
}

/* ---------- Under dagen: meddelanden och händelselogg ---------- */
let DF = { tab: "msg", feed: "me" };
const toMe = m => C.isForMe(m, S.me, Store.uid);
function renderDay() {
  const v = $("#dag");
  if (!v.dataset.built) {
    v.dataset.built = "1";
    v.innerHTML = `
      <h1>Under dagen</h1>
      <div class="seg" role="group" aria-label="Visa"><button data-tab="msg">Meddelanden</button><button data-tab="log">Händelselogg</button></div>
      <div id="dayMsg">
        <form class="card" id="msgForm" style="margin-top:14px">
          <label for="msgTo" style="margin-top:0">Till</label>
          <select id="msgTo"><option value="all">Alla funktionärer</option>${usedRoles().map(r => `<option value="${r.id}">${esc(r.name)}</option>`).join("")}</select>
          <label for="msgText">Meddelande</label>
          <div class="chips" id="quick">${QUICK.map((q, i) => `<button type="button" data-q="${i}">${esc(q.trim())}</button>`).join("")}</div>
          <textarea id="msgText" required maxlength="1000" placeholder="Skriv ditt meddelande"></textarea>
          <div class="row" style="margin-top:10px"><label style="margin:0;display:flex;gap:6px;align-items:center;font-weight:500"><input type="checkbox" id="msgUrgent" style="width:auto"> Brådskande</label><label style="margin:0 0 0 12px;display:flex;gap:6px;align-items:center;font-weight:500"><input type="checkbox" id="msgAsk" style="width:auto"> Ja/Nej-fråga</label><button class="btn" style="margin-left:auto">Skicka</button></div>
        </form>
        <div class="row" style="margin-top:16px"><div class="seg" role="group" aria-label="Flöde"><button data-feed="me">Till mig</button><button data-feed="all">Alla</button></div></div>
        <div class="feed" id="feed"></div>
      </div>
      <div id="dayLog" hidden>
        <form class="card" id="logForm" style="margin-top:14px">
          <p class="small muted" style="margin:0">Logga det som ska med i bestyrelserapporten: protester, klagomål, händelser och hur vaccinationskontrollen gjordes.</p>
          <label for="logKind">Typ</label>
          <select id="logKind">${LOGKINDS.map(k => `<option value="${k.id}">${esc(k.name)}</option>`).join("")}</select>
          <label for="logText">Vad hände, vem berördes, vad gjordes?</label>
          <textarea id="logText" required maxlength="2000"></textarea>
          <div class="row" style="margin-top:10px"><button class="btn" style="margin-left:auto">Spara i loggen</button></div>
        </form>
        <div class="feed" id="logFeed"></div>
      </div>`;
  }
  $$("#dag [data-tab]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === DF.tab));
  $$("#dag [data-feed]").forEach(b => b.setAttribute("aria-pressed", b.dataset.feed === DF.feed));
  $("#dayMsg").hidden = DF.tab !== "msg";
  $("#dayLog").hidden = DF.tab !== "log";
  const msgs = S.msgs.filter(m => DF.feed === "all" || toMe(m)).sort((a, b) => b.at - a.at);
  $("#feed").innerHTML = msgs.length ? msgs.map(m => `<div class="msg${m.urgent ? " urgent" : ""}${m.fromKey === Store.uid ? " mine" : ""}">
      <div class="h"><b>${esc(m.fromName || "Okänd")}</b><span>${esc(roleName(m.fromRole))}</span><span>→ ${esc(roleName(m.to))}</span>${m.urgent ? `<span class="pill red">Brådskande</span>` : ""}<span style="margin-left:auto">${esc(fmtT(m.at))}</span>${m.fromKey === Store.uid ? `<button class="btn ghost sm" data-act="delMsg" data-id="${esc(m.id)}">Ta bort</button>` : ""}</div>
      <div class="t">${m.ask ? `<span class="pill blue">Ja/Nej</span> ` : ""}${esc(m.text)}</div>${askBlock(m)}</div>`).join("") : `<p class="empty">Inga meddelanden ännu.</p>`;
  const log = S.log.slice().sort((a, b) => b.at - a.at);
  $("#logFeed").innerHTML = log.length ? log.map(l => `<div class="msg"><div class="h"><span class="pill">${esc((LOGKINDS.find(k => k.id === l.kind) || {}).name || l.kind)}</span><b>${esc(l.byName || "")}</b><span>${esc(roleName(l.byRole))}</span><span style="margin-left:auto">${esc(fmtT(l.at))}</span>${l.byKey === Store.uid ? `<button class="btn ghost sm" data-act="delLog" data-id="${esc(l.id)}">Ta bort</button>` : ""}</div><div class="t">${esc(l.text)}</div></div>`).join("") : `<p class="empty">Inga händelser loggade.</p>`;
}
/* Funktionärslistan per arrangemang: används för att räkna vilka som ska svara på Ja/Nej-frågor. */
function registerMe() {
  if (!S.ev || !S.me) return;
  const p = { name: S.me.name, roles: myRoles(), at: Date.now() };
  const old = S.people.find(x => x.id === Store.uid);
  if (old && old.name === p.name && String(old.roles) === String(p.roles)) return;
  Store.put(`events/${S.ev.id}/people`, Store.uid, p).catch(() => {});
}
function askBlock(m) {
  if (!m.ask) return "";
  const st = C.answerStats(m, S.answers, S.people);
  const mine = S.answers.find(a => a.msg === m.id && a.key === Store.uid);
  if (st.done && !m.closed) lockQuestion(m);
  const canAnswer = m.fromKey !== Store.uid && toMe(m) && !st.done;
  const names = v => st.answered.filter(a => a.answer === v).map(a => a.name).join(", ") || "–";
  return `<div class="ask">
    ${canAnswer ? `<div class="row" style="gap:8px"><button class="btn sm${mine && mine.answer === "ja" ? "" : " ghost"}" data-ans="ja" data-mid="${esc(m.id)}" aria-pressed="${!!(mine && mine.answer === "ja")}">Ja</button><button class="btn sm${mine && mine.answer === "nej" ? "" : " ghost"}" data-ans="nej" data-mid="${esc(m.id)}" aria-pressed="${!!(mine && mine.answer === "nej")}">Nej</button></div>` : ""}
    ${st.done ? `<div class="row" style="gap:8px"><span class="pill ok">Klar</span><span class="small muted">Alla har svarat. Svaren är låsta.${mine ? " Ditt svar: " + (mine.answer === "ja" ? "Ja" : "Nej") + "." : ""}</span></div>` : ""}
    <div class="small" style="margin-top:6px"><b>Ja ${st.ja}</b> · <b>Nej ${st.nej}</b> · ${st.done ? `alla ${st.expected} har svarat` : `${st.missing.length} av ${st.expected} har inte svarat`}</div>
    <details class="small muted"><summary>Vem har svarat?</summary>Ja: ${esc(names("ja"))}<br>Nej: ${esc(names("nej"))}<br>Inte svarat: ${esc(st.missing.join(", ") || "–")}</details>
  </div>`;
}
const locking = new Set();
function lockQuestion(m) {
  if (locking.has(m.id) || !S.ev) return;
  locking.add(m.id);
  const { id, ...data } = C.closeQuestion(m, S.answers, S.people, Date.now());
  Store.put(`events/${S.ev.id}/msgs`, id, data).catch(() => locking.delete(m.id));
}
async function answer(mid, val) {
  if (!needMe()) return;
  const m = S.msgs.find(x => x.id === mid);
  if (m && C.answerStats(m, S.answers, S.people).done) { toast("Frågan är klar och svaren är låsta."); return; }
  const a = { msg: mid, key: Store.uid, name: S.me.name, answer: val, at: Date.now() };
  S.answers = S.answers.filter(x => !(x.msg === mid && x.key === Store.uid)).concat(Object.assign({ id: mid + "-" + Store.uid }, a)); render();
  try { await Store.put(`events/${S.ev.id}/answers`, (mid + "-" + Store.uid).slice(0, 60), a); } catch (e) { toast("Kunde inte spara svaret."); }
}
function unread() { return C.unreadCount(S.msgs, S.me, Store.uid, Store.pref("seen:" + (S.ev && S.ev.id)) || 0); }
function markSeen() { if (S.ev) Store.pref("seen:" + S.ev.id, Date.now()); }
function renderBadge() {
  const n = $("#dag").classList.contains("on") ? 0 : unread();
  const b = $("#badge");
  b.textContent = n; b.hidden = !n;
}
function toast(text) {
  const t = $("#toast");
  t.textContent = text; t.classList.add("on");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 7000);
}

/* ---------- Dokument ---------- */
const DOCS = () => C.documents(ctx());
let openDoc = null, lastAi = "";
function renderDocs() {
  const v = $("#dokument");
  const list = DOCS();
  v.innerHTML = `<h1>Dokumentation</h1><p class="muted">Underlag som ska delas med organisationer efter arrangemanget. Innehållet hämtas från checklistor, händelselogg och reflektioner. Kopiera in i respektive blankett eller ladda ner.</p>
    <div class="doclist">${list.map(d => `<div class="card doc"><div><h3 style="margin:0">${esc(d.title)}</h3><span class="small muted">Till: ${esc(d.to)}</span></div><button class="btn ${openDoc === d.id ? "" : "ghost"} sm" data-act="openDoc" data-id="${d.id}">${openDoc === d.id ? "Stäng" : "Visa"}</button>${openDoc === d.id ? `<div style="grid-column:1/-1"><div class="row" style="margin-bottom:8px"><button class="btn sm" data-act="copyDoc" data-id="${d.id}">Kopiera</button><button class="btn ghost sm" data-act="dlDoc" data-id="${d.id}">Ladda ner .md</button><span class="small muted" id="docMsg"></span></div><pre class="out">${esc(d.build())}</pre></div>` : ""}</div>`).join("")}</div>`;
}

/* ---------- AAR ---------- */
const Q = C.AAR_Q;
let aarDirty = false;
function myAar() { return S.aar.find(a => a.id === Store.uid); }
function renderAar() {
  const v = $("#aar");
  if (!v.dataset.built) {
    v.dataset.built = "1";
    v.innerHTML = `<h1>AAR – efter arrangemanget</h1>
      <p class="muted">En kort reflektion per funktionär. Svaren summeras automatiskt till en gemensam rapport nedan.</p>
      <div class="grid2">
        <form class="card" id="aarForm">
          <h2>Min reflektion</h2>
          <label for="aRole">Min funktion</label>
          <select id="aRole">${usedRoles().map(r => `<option value="${r.id}">${esc(r.name)}</option>`).join("")}<option value="ovr">Övrig</option></select>
          <label>Hur gick det för din funktion?</label>
          <div class="stars" id="aRate">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" aria-pressed="false" aria-label="${n} av 5">${n}</button>`).join("")}</div>
          ${Q.map(([k, q]) => `<label for="a_${k}">${q}</label><textarea id="a_${k}" maxlength="1500"></textarea>`).join("")}
          <div class="row" style="margin-top:12px"><span class="small muted" id="aarMsg"></span><button class="btn" style="margin-left:auto">Spara reflektion</button></div>
        </form>
        <div id="aarSum"></div>
      </div>`;
  }
  const mine = myAar();
  if (!aarDirty) {
    $("#aRole").value = (mine && mine.role) || myRole();
    const r = mine ? mine.rating : 0;
    $$("#aRate button").forEach(b => b.setAttribute("aria-pressed", String(Number(b.dataset.n) === r)));
    Q.forEach(([k]) => { $("#a_" + k).value = (mine && mine[k]) || ""; });
    $("#aarMsg").textContent = mine ? "Sparad " + fmtT(mine.at) : "";
  }
  const A = S.aar;
  const { avg, dist } = C.aarSummary(A);
  $("#aarSum").innerHTML = `<h2>Gemensam rapport</h2>
    ${A.length ? `<div class="kpis" style="margin:0 0 14px"><div class="card"><b>${A.length}</b><span class="muted">svar</span></div><div class="card"><b>${avg ? avg.toFixed(1) : "–"}</b><span class="muted">snittbetyg</span></div><div class="card"><b>${new Set(A.map(a => a.role)).size}</b><span class="muted">funktioner</span></div></div>
    <div class="bars" style="margin-bottom:16px">${dist.map(x => `<div class="bar" style="cursor:default"><span>Betyg ${x.n}</span><span class="tr"><i style="width:${pct(x.c, A.length)}%;background:var(--gold)"></i></span><b>${x.c}</b></div>`).join("")}</div>
    <h3>Behåll</h3>${A.filter(a => a.good).map(a => `<div class="quote">${esc(a.good)}<div class="small muted">${esc(roleName(a.role))}</div></div>`).join("") || `<p class="muted">Inga svar ännu.</p>`}
    <h3 style="margin-top:14px">Förbättra</h3>${A.filter(a => a.improve).map(a => `<div class="quote">${esc(a.improve)}<div class="small muted">${esc(roleName(a.role))}</div></div>`).join("") || `<p class="muted">Inga svar ännu.</p>`}
    <div class="row" style="margin-top:16px"><button class="btn ghost" data-act="aiSum" id="aiBtn" hidden>Sammanfatta med Claude</button><a class="btn ghost" href="#dokument" data-act="gotoAarDoc">Exportera rapport</a></div>
    <div id="aiOut">${lastAi ? `<pre class="out">${esc(lastAi)}</pre>` : ""}</div>` : `<p class="empty">Inga reflektioner ännu. Be alla funktionärer fylla i sin efter arrangemanget.</p>`}`;
  if (A.length) sampleReady.then(s => { const b = $("#aiBtn"); if (b && s) b.hidden = false; });
}
const sampleReady = (window.claude && window.claude.use ? Promise.race([window.claude.use("sample").catch(() => null), new Promise(r => setTimeout(() => r(null), 15000))]) : Promise.resolve(null));
async function aiSummary() {
  const s = await sampleReady; if (!s) return;
  const b = $("#aiBtn"); b.disabled = true; b.textContent = "Sammanfattar…";
  const data = S.aar.map(a => `Funktion: ${roleName(a.role)}; betyg: ${a.rating || "-"}\n` + Q.map(([k, q]) => `${q} ${a[k] || "-"}`).join("\n")).join("\n\n");
  const prompt = `Du sammanfattar en After Action Review efter ett hundarrangemang (${kindNow().name.toLowerCase()}) som en lokal kennelklubb arrangerat. Skriv på svenska, kort och konkret, utan rubriker med fetstil. Ge: 1) tre till fem teman som återkommer, 2) det som ska behållas, 3) de viktigaste förbättringarna som konkreta åtgärder med föreslagen ansvarig funktion. Namnge inga personer.\n\nReflektioner:\n${data}`;
  try {
    const r = await s(prompt, { onText: ({ text }) => { const o = $("#aiOut"); if (o) o.innerHTML = `<pre class="out">${esc(text)}</pre>`; } });
    lastAi = r.text;
  } catch (e) {
    const o = $("#aiOut"); if (o) o.innerHTML = `<p class="small muted">Det gick inte att sammanfatta just nu.</p>`;
  }
  b.disabled = false; b.textContent = "Sammanfatta igen";
}

/* ---------- Handlingar ---------- */
function needMe() {
  if (S.me) return true;
  openWho(); return false;
}
async function toggleTask(id) {
  if (!needMe()) return;
  const c = Object.assign({}, S.checks[id] || {});
  c.done = !c.done;
  if (c.done) { c.by = S.me.name; const tr = (ALL.find(t => t.id === id) || {}).role; c.role = myRoles().includes(tr) ? tr : myRole(); c.at = Date.now(); } else { delete c.by; delete c.at; }
  S.checks[id] = c; render();
  try { await Store.put(`events/${S.ev.id}/checks`, id, c); } catch (e) { toast("Kunde inte spara. Har du redigeringsrätt?"); }
}
function openTaskMenu(id) {
  const t = ALL.find(x => x.id === id), c = chk(t), d = $("#taskDlg");
  $("#tdTitle").textContent = t.text;
  $("#tdMeta").innerHTML = `${esc(roleName(t.role))} · ${PHASE[t.ph]}${dueOf(t) ? " · " + esc(fmtD(dueOf(t))) : ""}${t.fl.includes("k") ? " · Regelkrav" : ""}`;
  $("#tdSrc").href = /^https?:/.test(t.src) ? t.src : HANDBOK + encodeURI(t.src);
  $("#tdSrc").textContent = /^https?:/.test(t.src) ? "Läs mer i anvisningarna" : "Läs mer i handboken";
  $("#tdNa").checked = !!c.na;
  $("#tdNote").value = c.note || "";
  d.dataset.id = id; d.showModal();
}
async function saveTaskMenu() {
  if (!needMe()) return;
  const d = $("#taskDlg"), id = d.dataset.id;
  const c = Object.assign({}, S.checks[id] || {});
  c.na = $("#tdNa").checked; c.note = $("#tdNote").value.trim();
  S.checks[id] = c; d.close(); render();
  try { await Store.put(`events/${S.ev.id}/checks`, id, c); } catch (e2) { toast("Kunde inte spara."); }
}
function openWho() {
  const d = $("#whoDlg");
  $("#whoName").value = (S.me && S.me.name) || "";
  $("#whoRoles").innerHTML = roleChecks(usedRoles(), myRoles());
  $("#invite").hidden = Store.mode !== "server";
  $("#inviteLink").value = Store.mode === "server" ? Store.inviteLink() : "";
  d.showModal();
}
function saveWho() {
  const name = $("#whoName").value.trim();
  if (!name) return;
  const roles = checkedIn("#whoRoles");
  if (!roles.length) { toast("Välj minst en roll."); return; }
  S.me = { name, roles };
  setTimeout(registerMe, 0);
  Store.pref("me", S.me); LF.role = null;
  $("#whoDlg").close(); render();
}
function openEvent(isNew) {
  const d = $("#evDlg"), e = isNew ? {} : S.ev || {};
  d.dataset.id = isNew ? "" : e.id || "";
  $("#evTitle").textContent = isNew ? "Nytt arrangemang" : "Arrangemang";
  $("#eName").value = e.name || "";
  $("#eClub").value = e.club || "";
  $("#clubList").innerHTML = clubOpts().map(c => `<option value="${esc(c.name)}">${esc(CLUB[c.type] || "")}</option>`).join("");
  $("#eDate").value = e.date || isoLocal(addD(today(), 180));
  $("#ePlace").value = e.place || "";
  $("#eType").value = e.clubType || "lans";
  $("#eDogs").value = e.dogs || "";
  $("#eIndoor").value = e.indoor ? "1" : "0";
  $("#eHand").checked = !!e.handling;
  $("#eKind").innerHTML = KINDS.map(k => `<option value="${k.id}">${esc(k.name)}</option>`).join("");
  $("#eKind").value = C.kindOf(e);
  kindFields();
  const kr = C.rolesOfKind(ROLES, e);
  $("#eRoles").innerHTML = roleChecks(kr, e.skipRoles ? kr.map(r => r.id).filter(id => !e.skipRoles.includes(id)) : C.suggestRoles(ROLES, e));
  rolesTouched = !!e.skipRoles;
  if (!e.skipRoles) suggestInDialog();
  $("#evPick").innerHTML = S.events.length > 1 || (!isNew && S.events.length) ? `<label for="evSel">Byt arrangemang</label><select id="evSel">${S.events.slice().sort((a, b) => (a.date || "").localeCompare(b.date || "")).map(x => `<option value="${esc(x.id)}"${S.ev && x.id === S.ev.id ? " selected" : ""}>${esc(x.name)} (${esc(x.date || "")})</option>`).join("")}</select>` : "";
  d.showModal();
}
function clubOpts() { return C.clubOptions(window.CLUBS, S.events); }
function pickClub() {
  const m = C.matchClub($("#eClub").value, clubOpts());
  if (m.type) { $("#eClub").value = m.name; $("#eType").value = m.type; if (!rolesTouched) suggestInDialog(); }
}
let rolesTouched = false;
function dialogEvent() {
  return { kind: $("#eKind").value, clubType: $("#eType").value, dogs: Number($("#eDogs").value) || 0, indoor: $("#eIndoor").value === "1", handling: $("#eHand").checked };
}
function kindFields() {
  const utst = $("#eKind").value === "utst";
  $("#utstOnly").hidden = !utst; $("#eHandRow").hidden = !utst;
  if (!utst) $("#eHand").checked = false;
}
function suggestInDialog() {
  const want = C.suggestRoles(ROLES, dialogEvent());
  $$("#eRoles input").forEach(i => { i.checked = want.includes(i.value); });
}
async function saveEvent() {
  const d = $("#evDlg");
  const id = d.dataset.id || Store.newId();
  const old = S.events.find(x => x.id === id) || {};
  const ev = { name: $("#eName").value.trim(), club: C.matchClub($("#eClub").value, clubOpts()).name, date: $("#eDate").value, place: $("#ePlace").value.trim(), clubType: $("#eType").value, dogs: Number($("#eDogs").value) || 0, indoor: $("#eIndoor").value === "1", handling: $("#eHand").checked, kind: $("#eKind").value, skipRoles: C.rolesOfKind(ROLES, { kind: $("#eKind").value }).map(r => r.id).filter(id => !checkedIn("#eRoles").includes(id)), created: old.created || Date.now() };
  if (!ev.name || !ev.date) return;
  d.close();
  try { await Store.put("events", id, ev); } catch (e2) { toast("Kunde inte spara arrangemanget."); return; }
  selectEvent(Object.assign({ id }, ev));
}
function selectEvent(ev) {
  const changed = !S.ev || S.ev.id !== ev.id;
  S.ev = ev; Store.pref("event", ev.id);
  if (changed) subscribeEvent();
  render();
}
function subscribeEvent() {
  unsubs.forEach(u => u()); unsubs = [];
  S.checks = {}; S.msgs = []; S.log = []; S.aar = []; S.people = []; S.answers = []; msgsLoaded = false; aarDirty = false; lastAi = "";
  $("#dag").dataset.built = ""; $("#aar").dataset.built = "";
  const base = "events/" + S.ev.id;
  unsubs.push(Store.watch(base + "/checks", rows => { if (!rows) return; S.checks = Object.fromEntries(rows.map(r => [r.id, r])); render(); }));
  unsubs.push(Store.watch(base + "/msgs", (rows, info) => {
    if (!rows) return;
    if (msgsLoaded && S.me) {
      const known = new Set(S.msgs.map(m => m.id));
      rows.filter(m => !known.has(m.id) && m.fromKey !== Store.uid && toMe(m)).forEach(m => toast((m.urgent ? "Brådskande: " : "") + (m.fromName || "") + ": " + m.text));
    }
    S.msgs = rows; if (!info || !info.fromCache) msgsLoaded = true;
    if ($("#dag").classList.contains("on")) markSeen();
    render();
  }));
  unsubs.push(Store.watch(base + "/log", rows => { if (!rows) return; S.log = rows; render(); }));
  unsubs.push(Store.watch(base + "/aar", rows => { if (!rows) return; S.aar = rows; render(); }));
  unsubs.push(Store.watch(base + "/people", rows => { if (!rows) return; S.people = rows; render(); }));
  unsubs.push(Store.watch(base + "/answers", rows => { if (!rows) return; S.answers = rows; render(); }));
  registerMe();
}
async function copyText(text, msgEl) {
  try { await navigator.clipboard.writeText(text); if (msgEl) msgEl.textContent = "Kopierat."; }
  catch (e) { if (msgEl) msgEl.textContent = "Kopiering stöds inte här. Markera texten och kopiera."; }
}
const dlReady = (window.claude && window.claude.use ? Promise.race([window.claude.use("downloads").catch(() => null), new Promise(r => setTimeout(() => r(null), 15000))]) : Promise.resolve(null));
async function download(name, text, msgEl) {
  const dl = await dlReady;
  if (dl) { try { await dl.save({ filename: name, data: new Blob([text], { type: "text/markdown" }) }); if (msgEl) msgEl.textContent = "Sparad."; return; } catch (e) { if (msgEl) msgEl.textContent = "Nedladdningen avbröts."; return; } }
  try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/markdown" })); a.download = name; a.click(); }
  catch (e) { if (msgEl) msgEl.textContent = "Nedladdning stöds inte här. Använd Kopiera."; }
}
const slug = s => (s || "dokument").toLowerCase().replace(/[åä]/g, "a").replace(/ö/g, "o").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* ---------- Händelser ---------- */
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act],[data-role],[data-phase],[data-ph],[data-tab],[data-feed],[data-q],[data-ans],#aRate button");
  if (!el) return;
  if (el.dataset.ans) { answer(el.dataset.mid, el.dataset.ans); return; }
  if (el.matches("#aRate button")) { $$("#aRate button").forEach(b => b.setAttribute("aria-pressed", String(b === el))); aarDirty = true; return; }
  if (el.dataset.role && el.classList.contains("bar")) { LF.role = el.dataset.role; location.hash = "#listor"; return; }
  if (el.dataset.phase) { LF.ph = el.dataset.phase; LF.role = "all"; return; }
  if (el.dataset.ph) { LF.ph = el.dataset.ph; render(); return; }
  if (el.dataset.tab) { DF.tab = el.dataset.tab; render(); return; }
  if (el.dataset.feed) { DF.feed = el.dataset.feed; render(); return; }
  if (el.dataset.q != null) { const ta = $("#msgText"); ta.value = QUICK[el.dataset.q]; ta.focus(); return; }
  const act = el.dataset.act, li = el.closest(".task");
  if (act === "toggle") toggleTask(li.dataset.id);
  else if (act === "taskMenu") openTaskMenu(li.dataset.id);
  else if (act === "newEvent") openEvent(true);
  else if (act === "delMsg") Store.del(`events/${S.ev.id}/msgs`, el.dataset.id);
  else if (act === "delLog") Store.del(`events/${S.ev.id}/log`, el.dataset.id);
  else if (act === "openDoc") { openDoc = openDoc === el.dataset.id ? null : el.dataset.id; render(); }
  else if (act === "copyDoc") copyText(DOCS().find(d => d.id === el.dataset.id).build(), $("#docMsg"));
  else if (act === "dlDoc") { const d = DOCS().find(x => x.id === el.dataset.id); download(slug(S.ev.name + "-" + d.title) + ".md", d.build(), $("#docMsg")); }
  else if (act === "aiSum") aiSummary();
  else if (act === "gotoAarDoc") openDoc = "aar";
});
document.addEventListener("change", e => {
  if (e.target.closest && e.target.closest("#eRoles")) { rolesTouched = true; return; }
  if (e.target.id === "eKind") { kindFields(); $("#eRoles").innerHTML = roleChecks(C.rolesOfKind(ROLES, dialogEvent()), []); rolesTouched = false; suggestInDialog(); return; }
  if (["eType", "eDogs", "eIndoor", "eHand"].includes(e.target.id) && !rolesTouched) suggestInDialog();
  if (e.target.id === "eClub") return pickClub();
  if (e.target.id === "lfRole") { LF.role = e.target.value; render(); }
  else if (e.target.id === "lfDone") { LF.showDone = e.target.checked; render(); }
  else if (e.target.id === "evSel") { const ev = S.events.find(x => x.id === e.target.value); if (ev) { $("#evDlg").close(); selectEvent(ev); } }
});
document.addEventListener("input", e => { if (e.target.closest("#aarForm")) aarDirty = true; });
/* Formulär skickas via klick på knappen (sandlådan i artifact-visaren kan stoppa vanlig submit). */
document.addEventListener("submit", e => e.preventDefault());
document.addEventListener("click", e => {
  const b = e.target.closest("form button:not([type=button])");
  if (!b) return;
  e.preventDefault();
  if (b.form.reportValidity()) onSubmit(b.form);
}, true);
async function onSubmit(f) {
  if (f.id === "whoForm") return saveWho();
  if (f.id === "evForm") return saveEvent();
  if (f.id === "tdForm") return saveTaskMenu();
  if (!needMe()) return;
  if (f.id === "msgForm") {
    const text = $("#msgText").value.trim(); if (!text) return;
    const m = { to: $("#msgTo").value, text, urgent: $("#msgUrgent").checked, ask: $("#msgAsk").checked, fromName: S.me.name, fromRole: myRole(), fromKey: Store.uid, at: Date.now() };
    $("#msgText").value = ""; $("#msgUrgent").checked = false; $("#msgAsk").checked = false;
    try { await Store.put(`events/${S.ev.id}/msgs`, Store.newId(), m); } catch (e2) { toast("Meddelandet kunde inte skickas."); $("#msgText").value = text; }
  } else if (f.id === "logForm") {
    const text = $("#logText").value.trim(); if (!text) return;
    const l = { kind: $("#logKind").value, text, byName: S.me.name, byRole: myRole(), byKey: Store.uid, at: Date.now() };
    $("#logText").value = "";
    try { await Store.put(`events/${S.ev.id}/log`, Store.newId(), l); } catch (e2) { toast("Kunde inte spara i loggen."); $("#logText").value = text; }
  } else if (f.id === "aarForm") {
    const pressed = $("#aRate button[aria-pressed=true]");
    const a = { name: S.me.name, role: $("#aRole").value, rating: pressed ? Number(pressed.dataset.n) : 0, at: Date.now() };
    Q.forEach(([k]) => (a[k] = $("#a_" + k).value.trim()));
    aarDirty = false;
    try { await Store.put(`events/${S.ev.id}/aar`, Store.uid, a); $("#aarMsg").textContent = "Sparad."; } catch (e2) { $("#aarMsg").textContent = "Kunde inte spara."; }
  }
}
$("#whoBtn").addEventListener("click", openWho);
$("#eSuggest").addEventListener("click", () => { suggestInDialog(); rolesTouched = false; });
$("#inviteShare").addEventListener("click", async () => {
  const url = Store.inviteLink();
  try {
    if (navigator.share) await navigator.share({ title: "Utställningskollen", text: "Gå med i klubbens arrangemang i Utställningskollen:", url });
    else { await navigator.clipboard.writeText(url); toast("Länken är kopierad."); }
  } catch (e) { $("#inviteLink").select(); }
});
$("#evBtn").addEventListener("click", () => openEvent(false));
$("#evNewBtn").addEventListener("click", () => { $("#evDlg").close(); openEvent(true); });
$$("dialog [data-close]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));

/* ---------- Start ---------- */
(async function boot() {
  S.loading = true;
  route();
  $("#mode").textContent = "Ansluter…";
  await Store.init();
  Store.watch("events", rows => {
    if (!rows) { renderTop(); return; }
    S.events = rows; S.loading = false;
    const want = (S.ev && S.ev.id) || Store.pref("event");
    const ev = rows.find(r => r.id === want) || rows.slice().sort((a, b) => (a.date || "").localeCompare(b.date || ""))[0];
    if (ev) selectEvent(ev); else { S.ev = null; render(); }
  });
  render();
  if (!S.me) setTimeout(() => { if (!S.me && !$("#evDlg").open) openWho(); }, 600);
})();
}
