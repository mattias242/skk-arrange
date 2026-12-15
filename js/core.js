/* Kärnlogik utan DOM: regler, beredskap, meddelanden, dokument och AAR.
 * Laddas som window.Core i webbläsaren och med require() i testerna.
 * Ändra här via test först (tests/ och features/). */
(function (root, factory) {
  const Core = factory();
  if (typeof module === "object" && module.exports) module.exports = Core;
  else root.Core = Core;
})(typeof self !== "undefined" ? self : this, function () {
  const DAY = 864e5;
  const PHASE = { f: "Före", u: "Under", e: "Efter" };
  const CLUB = { lans: "Länsklubb", special: "Specialklubb", ras: "Rasklubb/lokalavdelning", mindre: "Mindre arrangemang" };

  /* ---- Datum (alltid lokala hela dagar) ---- */
  const parseD = s => { if (!s) return null; const [y, m, d] = String(s).split("-").map(Number); return new Date(y, m - 1, d); };
  const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const diffD = (a, b) => Math.round((a - b) / DAY);
  const isoDate = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const fmtD = d => d.toLocaleDateString("sv-SE", { day: "numeric", month: "short", year: "numeric" });
  const fmtT = ms => new Date(ms).toLocaleString("sv-SE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

  /* ---- Uppgifter ---- */
  function buildTasks(roles, tasks) {
    const out = [];
    for (const r of roles) (tasks[r.id] || []).forEach((t, i) => out.push({ id: r.id + "-" + i, role: r.id, kind: r.kind || "utst", ph: t[0], days: t[1], text: t[2], fl: t[3] || "", src: t[4] || "" }));
    return out;
  }
  function applies(t, ev) {
    const f = t.fl || "";
    if (f.includes("x")) return false;
    if (!ev) return true;
    if ((t.kind || "utst") !== kindOf(ev)) return false;
    if (ev.skipRoles && ev.skipRoles.includes(t.role)) return false;
    const lans = ev.clubType === "lans";
    if (f.includes("L") && !lans) return false;
    if (f.includes("S") && lans) return false;
    if (f.includes("V") && !(Number(ev.dogs) >= 400)) return false;
    if (f.includes("I") && !ev.indoor) return false;
    if (f.includes("U") && ev.indoor) return false;
    if (f.includes("H") && !ev.handling) return false;
    return true;
  }
  const chk = (checks, t) => (checks && checks[t.id]) || {};
  const active = (all, ev, checks) => all.filter(t => applies(t, ev) && !chk(checks, t).na);
  function dueOf(t, ev) {
    const d = parseD(ev && ev.date);
    return d ? addD(d, t.days == null ? 0 : t.days) : null;
  }
  function stats(list, checks) {
    const done = list.filter(t => chk(checks, t).done).length;
    return { n: list.length, done, p: pct(done, list.length) };
  }

  /* ---- Beredskap ---- */
  function readiness({ all, ev, checks, roles, today }) {
    const t0 = startOfDay(today || new Date());
    const act = active(all, ev, checks);
    const phase = {};
    for (const k of ["f", "u", "e"]) phase[k] = stats(act.filter(t => t.ph === k), checks);
    const total = stats(act, checks);
    const d = parseD(ev && ev.date);
    const daysLeft = d ? diffD(d, t0) : null;
    const after = daysLeft != null && daysLeft < 0;
    const open = act.filter(t => !chk(checks, t).done && t.ph !== "u" && dueOf(t, ev));
    const overdue = open.filter(t => dueOf(t, ev) < t0).sort((a, b) => dueOf(a, ev) - dueOf(b, ev));
    const soon = open.filter(t => t.ph === "f" && diffD(dueOf(t, ev), t0) >= 0 && diffD(dueOf(t, ev), t0) <= 14).sort((a, b) => dueOf(a, ev) - dueOf(b, ev));
    const kravLeft = act.filter(t => t.fl.includes("k") && t.ph === "f" && !chk(checks, t).done).length;
    const byRole = usedRoles(roles, ev).map(r => {
      const mine = act.filter(t => t.role === r.id);
      return { role: r.id, name: r.name, before: stats(mine.filter(t => t.ph === "f"), checks), total: stats(mine, checks) };
    }).filter(x => x.total.n);
    return { phase, total, head: after ? total : phase.f, after, daysLeft, overdue, soon, kravLeft, byRole };
  }

  /* ---- Meddelanden ---- */
  /* Roller: ett arrangemang kan välja bort roller (ev.skipRoles); en person kan ha flera (me.roles). */
  const rolesOf = me => (me ? (Array.isArray(me.roles) && me.roles.length ? me.roles : me.role ? [me.role] : []) : []);
  const kindOf = ev => (ev && ev.kind) || "utst";
  const rolesOfKind = (roles, ev) => (roles || []).filter(r => (r.kind || "utst") === kindOf(ev));
  const usedRoles = (roles, ev) => rolesOfKind(roles, ev).filter(r => !(ev && ev.skipRoles && ev.skipRoles.includes(r.id)));
  function suggestRoles(roles, ev) {
    const e = ev || {}, dogs = Number(e.dogs) || 0;
    const ok = { H: !!e.handling, P: !e.indoor || dogs >= 150, F: dogs >= 150, Y: e.clubType === "lans" || dogs >= 300, N: e.clubType !== "mindre" };
    return rolesOfKind(roles, e).filter(r => !r.when || ok[r.when]).map(r => r.id);
  }
  const isForMe = (m, me, uid) => !me || m.to === "all" || rolesOf(me).includes(m.to) || m.fromKey === uid;
  const unreadCount = (msgs, me, uid, seen) => msgs.filter(m => isForMe(m, me, uid) && m.fromKey !== uid && m.at > (seen || 0)).length;

  /* Ja/Nej-frågor: mottagare = funktionärer med rollen (eller alla) utom avsändaren.
     Senaste svaret per person gäller; svar från andra än mottagarna räknas inte. */
  function answerStats(msg, answers, people) {
    if (msg.closed) return Object.assign({ answered: [], missing: [] }, msg.closed, { done: true });
    const recips = (people || []).filter(p => p.id !== msg.fromKey && (msg.to === "all" || rolesOf(p).includes(msg.to)));
    const ids = new Set(recips.map(p => p.id));
    const last = {};
    (answers || []).filter(a => a.msg === msg.id && ids.has(a.key)).forEach(a => { if (!last[a.key] || a.at >= last[a.key].at) last[a.key] = a; });
    const vals = Object.values(last);
    return {
      expected: recips.length,
      ja: vals.filter(a => a.answer === "ja").length,
      nej: vals.filter(a => a.answer === "nej").length,
      answered: vals.map(a => ({ name: a.name, answer: a.answer })),
      missing: recips.filter(p => !last[p.id]).map(p => p.name),
      done: recips.length > 0 && recips.every(p => last[p.id])
    };
  }
  /* Låser en fråga när alla svarat: resultatet fryses i msg.closed och ändras inte av senare svar eller nya funktionärer. */
  function closeQuestion(msg, answers, people, at) {
    const st = answerStats(msg, answers, people);
    return Object.assign({}, msg, { closed: { expected: st.expected, ja: st.ja, nej: st.nej, answered: st.answered, missing: st.missing, at } });
  }

  /* ---- AAR ---- */
  const AAR_Q = [
    ["expected", "Vad var planerat för din funktion?"],
    ["happened", "Vad hände faktiskt?"],
    ["good", "Vad fungerade bra och ska behållas?"],
    ["improve", "Vad kan göras bättre, och hur?"]
  ];
  function aarSummary(aar) {
    const rated = aar.filter(a => a.rating);
    const avg = rated.length ? rated.reduce((s, a) => s + a.rating, 0) / rated.length : 0;
    const dist = [5, 4, 3, 2, 1].map(n => ({ n, c: aar.filter(a => a.rating === n).length }));
    return { n: aar.length, avg, dist, roles: new Set(aar.map(a => a.role)).size, keep: aar.filter(a => a.good), improve: aar.filter(a => a.improve) };
  }

  /* ---- Dokument ---- */
  function documents(ctx) {
    const { ev, checks, log, aar, all, roles, logKinds } = ctx;
    const roleName = id => (id === "all" ? "Alla" : (roles.find(r => r.id === id) || {}).name || "Övrig");
    const d = parseD(ev.date);
    const deadline = n => (d ? fmtD(addD(d, n)) : `${n} dagar efter`);
    const head = `Arrangemang: ${ev.name}\nDatum: ${d ? fmtD(d) : "–"}\nPlats: ${ev.place || "–"}\nArrangör: ${CLUB[ev.clubType] || ""}${ev.club ? " – " + ev.club : ""}\nAnmälda hundar: ${ev.dogs || "–"}\n`;
    const logOf = k => log.filter(l => l.kind === k).sort((a, b) => a.at - b.at);
    const logLines = k => { const L = logOf(k); return L.length ? L.map(l => `- ${fmtT(l.at)} (${roleName(l.byRole)}${l.byName ? ", " + l.byName : ""}): ${l.text}`).join("\n") : "- Inga noteringar (kryssa i Nej-rutan)"; };
    const status = ids => ids.map(id => { const t = all.find(x => x.id === id); if (!t || !applies(t, ev)) return ""; const c = chk(checks, t); return `- [${c.done ? "x" : " "}] ${t.text}${c.done && c.by ? ` (${c.by})` : ""}`; }).filter(Boolean).join("\n");
    const lans = ev.clubType === "lans";
    const act = active(all, ev, checks);
    const aarText = full => aarReport(aar, roleName, full ? head : null, ctx.aiText);
    const docs = [
      { id: "bestyrelse", title: "Underlag till bestyrelserapport", to: lans ? "SKK:s tävlingsavdelning och arrangerande klubb" : "Specialklubben centralt och arrangerande klubb",
        build: () => `# Underlag till bestyrelserapport\n\n${head}\nSkickas till: ${lans ? "SKK:s tävlingsavdelning senast " + deadline(14) : "specialklubben senast " + deadline(7) + " (vidare till SKK inom 14 dagar om händelser finns)"}\nBlankett: ${lans ? "https://www.skk.se/u-bestyrelserapport" : "https://www.skk.se/t98"}\n\n## Del I Protester (a–c)\n${logLines("protest")}\n\n## Del I d) Skäliga klagomål\n${logLines("klagomal")}\n\n## Del II Notering av händelse – domare\n${logLines("domare")}\n\n## Del III Övriga händelser\n### Oacceptabelt beteende\n${logLines("beteende")}\n### Hund förvarad olämpligt\n${logLines("varmbil")}\n### Person avvisad\n${logLines("avvisad")}\n### ID-kontroll\n${logLines("id")}\n### Sjukvård/olycka\n${logLines("sjukvard")}\n### Övrigt\n${logLines("ovrigt")}\n\n## Vaccinationskontroll\n${logLines("vaccin")}\n(Ange hur kontrollen gjordes och uppskattad andel kontrollerade hundar vid stickprov.)\n` },
      { id: "resultat", title: "Resultatrapportering till SKK", to: "SKK (Hunddata / resultatregistrering)",
        build: () => `# Resultatrapportering\n\n${head}\nResultat ska rapporteras elektroniskt senast ${deadline(21)} (tre veckor).\nMed SKK Dog Show går resultaten direkt till Hunddata, annars via SKK:s resultatregistrering på webben. Inloggning: tavling@skk.se.\n\n## Status\n${status(["adm-14", "rsa-11", "bes-12", "bes-11"])}\n` },
      { id: "bsi", title: "BSI-sammanställning", to: "SKK:s tävlingsavdelning",
        build: () => `# BSI – särskilda rasspecifika domaranvisningar\n\n${head}\nSkicka BSI-listor för alla BSI-raser till SKK:s tävlingsavdelning så snart som möjligt. Raser utan anmälda hundar markeras "inga anmälda".\n\n## Status\n${status(["rsa-6", "rsa-9", "rsa-11", "dom-8"])}\n\n## Ringar med BSI-raser (fyll i)\n- Ring:    Ras:    Blankett inlämnad: ja/nej\n` },
      { id: "hundsport", title: "Reportage till Hundsport", to: "Hundsport@skk.se", only: lans,
        build: () => `# Till Hundsport\n\nSkickas till Hundsport@skk.se senast ${deadline(14)}.\n\n${head}\n## Text (förslag)\n${ev.name} samlade ${ev.dogs || "[antal]"} anmälda hundar i ${ev.place || "[plats]"}. [Beskriv platsen och dagen, korta citat från domare eller utställare, oväntade händelser och nästa aktivitet i klubben.]\n\n## Bilder\n- Gruppvinnare (ange fotografens namn)\n- Mingelbilder\n` },
      { id: "shu", title: "Handlingresultat till SHU", to: "Sveriges Hundungdom, handlingkommitten@gmail.com", only: !!ev.handling,
        build: () => `# Resultat junior handling\n\n${head}\nSM-kvalresultat rapporteras direkt efter tävlingen till handlingkommitten@gmail.com (eller Sveriges Hundungdom, Box 478, 191 24 Sollentuna).\n\n## Resultat (fyll i)\n| Klass | Placering | Namn | Hund |\n|---|---|---|---|\n| Junior 10–13 | 1 | | |\n| Junior 14–17 | 1 | | |\n` },
      { id: "uthyrare", title: "Besiktning med uthyraren", to: "Uthyraren av platsen",
        build: () => `# Besiktning efter utställningen\n\n${head}\nDatum för besiktning: \nNärvarande (klubb): \nNärvarande (uthyrare): \n\n## Skador eller anmärkningar\n- \n\n## Återlämnat material\n- \n\nBåda parter är överens om ovanstående.\n\nKlubb: ____________   Uthyrare: ____________\n\n## Status\n${status(["kom-22", "kom-23"])}\n` },
      { id: "styrelse", title: "Arrangemangsrapport till klubbstyrelsen", to: "Klubbens styrelse",
        build: () => `# Arrangemangsrapport\n\n${head}\n## Beredskap och genomförande\n${["f", "u", "e"].map(k => { const s = stats(act.filter(t => t.ph === k), checks); return `- ${PHASE[k]}: ${s.done}/${s.n} klara (${s.p} %)`; }).join("\n")}\n\n## Per roll\n${roles.map(r => { const s = stats(act.filter(t => t.role === r.id), checks); return s.n ? `- ${r.name}: ${s.p} %` : ""; }).filter(Boolean).join("\n")}\n\n## Ej genomfört\n${act.filter(t => !chk(checks, t).done).map(t => `- ${roleName(t.role)}: ${t.text}`).join("\n") || "- Allt klart"}\n\n## Händelser\n${logKinds.map(k => { const n = logOf(k.id).length; return n ? `- ${k.name}: ${n}` : ""; }).filter(Boolean).join("\n") || "- Inga loggade händelser"}\n\n## Ekonomi (fyll i)\n- Intäkter: \n- Kostnader: \n- Resultat mot budget: \n\n${aarText(false)}` },
      { id: "aar", title: "AAR – gemensam rapport", to: "Klubbens styrelse och funktionärer", build: () => aarText(true) }
    ];
    const UTST = ["bestyrelse", "resultat", "bsi", "hundsport", "shu", "uthyrare"];
    return docs.filter(x => (x.only === undefined || x.only) && (kindOf(ev) === "utst" || !UTST.includes(x.id)));
  }
  function aarReport(aar, roleName, head, aiText) {
    if (!aar.length) return (head ? "# AAR – gemensam rapport\n\n" + head + "\n" : "## AAR\n") + "Inga reflektioner inlämnade ännu.\n";
    const s = aarSummary(aar);
    let out = `${head ? "# AAR – gemensam rapport\n\n" + head + "\n" : "## AAR – sammanfattning\n"}Antal reflektioner: ${s.n}\nSnittbetyg: ${s.avg ? s.avg.toFixed(1) : "–"} av 5\n\n`;
    if (aiText) out += `### Sammanfattning (Claude)\n${aiText}\n\n`;
    out += `### Behåll\n${s.keep.map(a => `- (${roleName(a.role)}) ${a.good}`).join("\n") || "-"}\n\n### Förbättra\n${s.improve.map(a => `- (${roleName(a.role)}) ${a.improve}`).join("\n") || "-"}\n`;
    if (head) {
      const byRole = {};
      aar.forEach(a => (byRole[a.role] = byRole[a.role] || []).push(a));
      out += `\n### Per funktion\n`;
      for (const r of Object.keys(byRole)) {
        out += `\n#### ${roleName(r)}\n`;
        byRole[r].forEach(a => { out += AAR_Q.map(([k, q]) => (a[k] ? `- ${q} ${a[k]}` : "")).filter(Boolean).join("\n") + (a.rating ? `\n- Betyg: ${a.rating}/5` : "") + "\n"; });
      }
    }
    return out;
  }

  /* Klubblista: länsklubbar först, sedan klubbar från tidigare arrangemang. */
  const clean = s => String(s || "").trim().replace(/\s+/g, " ");
  const key = s => clean(s).toLocaleLowerCase("sv");
  function clubOptions(clubs, events) {
    const seen = new Map();
    (clubs || []).forEach(c => seen.set(key(c.name), { name: c.name, type: c.type }));
    (events || []).forEach(e => { const k = key(e.club); if (k && !seen.has(k)) seen.set(k, { name: clean(e.club), type: e.clubType || null }); });
    const all = [...seen.values()];
    return all.filter(c => c.type === "lans").concat(all.filter(c => c.type !== "lans").sort((a, b) => a.name.localeCompare(b.name, "sv")));
  }
  function matchClub(txt, opts) {
    const hit = (opts || []).find(c => key(c.name) === key(txt));
    return hit ? { name: hit.name, type: hit.type || null } : { name: clean(txt), type: null };
  }

  return { PHASE, CLUB, AAR_Q, parseD, addD, diffD, isoDate, startOfDay, fmtD, fmtT, pct, buildTasks, applies, active, dueOf, stats, readiness, isForMe, unreadCount, aarSummary, documents, clubOptions, matchClub, rolesOf, usedRoles, suggestRoles, kindOf, rolesOfKind, answerStats, closeQuestion };
});
