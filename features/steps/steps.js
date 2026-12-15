const { Given, When, Then, Before } = require("@cucumber/cucumber");
const assert = require("node:assert/strict");
const { Core, DATA } = require("../../tests/load");

Before(function () {
  this.ev = null;
  this.checks = {};
  this.today = Core.parseD("2027-01-01");
  this.me = null;
  this.uid = "me";
  this.msgs = [];
  this.log = [];
  this.aar = [];
  this.all = Core.buildTasks(DATA.ROLES, DATA.TASKS);
  this.ctx = () => ({ ev: this.ev, checks: this.checks, log: this.log, aar: this.aar, all: this.all, roles: DATA.ROLES, logKinds: DATA.LOGKINDS, today: this.today });
  this.task = id => { const t = this.all.find(x => x.id === id); assert.ok(t, "okänd uppgift " + id); return t; };
  this.doc = id => Core.documents(this.ctx()).find(d => d.id === id);
});

Given("ett arrangemang den {string} för en {string} med {int} anmälda hundar utomhus", function (date, type, dogs) {
  this.ev = { id: "e1", name: "Testutställningen", date, place: "Testvallen", clubType: type, dogs, indoor: false, handling: false };
});
Given("att arrangemanget är en {string}", function (type) { this.ev.clubType = type; });
Given("att arrangemanget har {int} anmälda hundar", function (n) { this.ev.dogs = n; });
Given("att arrangemanget är inomhus", function () { this.ev.indoor = true; });
Given("att uppgiften {string} är markerad som ej aktuell", function (id) { this.checks[id] = { na: true }; });
Given("att uppgiften {string} är klar", function (id) { this.checks[id] = { done: true }; });
Given("att alla före-uppgifter för rollen {string} är klara", function (role) {
  this.all.filter(t => t.role === role && t.ph === "f").forEach(t => (this.checks[t.id] = { done: true }));
});
Given("att dagens datum är {string}", function (d) { this.today = Core.parseD(d); });

Then("ska uppgiften {string} gälla", function (id) { assert.equal(Core.applies(this.task(id), this.ev), true); });
Then("ska uppgiften {string} inte gälla", function (id) { assert.equal(Core.applies(this.task(id), this.ev), false); });
Then("ska uppgiften {string} förfalla {string}", function (id, d) { assert.equal(Core.isoDate(Core.dueOf(this.task(id), this.ev)), d); });
Then("ska uppgiften {string} inte ingå bland aktiva uppgifter", function (id) {
  assert.equal(Core.active(this.all, this.ev, this.checks).some(t => t.id === id), false);
});
Then("ska beredskapen för rollen {string} före utställningen vara {int} procent", function (role, p) {
  const r = Core.readiness(this.ctx());
  assert.equal(r.byRole.find(x => x.role === role).before.p, p);
});
Then("ska den totala beredskapen före utställningen vara mellan {int} och {int} procent", function (a, b) {
  const p = Core.readiness(this.ctx()).phase.f.p;
  assert.ok(p >= a && p <= b, "var " + p);
});
Then("ska uppgiften {string} vara försenad", function (id) { assert.ok(Core.readiness(this.ctx()).overdue.some(t => t.id === id)); });
Then("ska uppgiften {string} inte vara försenad", function (id) { assert.ok(!Core.readiness(this.ctx()).overdue.some(t => t.id === id)); });
Then("ska det vara {int} dagar kvar till utställningen", function (n) { assert.equal(Core.readiness(this.ctx()).daysLeft, n); });

Given("att jag är {string} med rollen {string}", function (name, role) { this.me = { name, role }; });
When("{string} med rollen {string} skickar {string} till {string}", function (name, role, text, to) {
  this.msgs.push({ id: "m" + this.msgs.length, fromName: name, fromRole: role, fromKey: "k-" + name, text, to, at: 1000 + this.msgs.length });
});
Then("ska jag se meddelandet {string}", function (text) {
  assert.ok(this.msgs.filter(m => Core.isForMe(m, this.me, this.uid)).some(m => m.text === text));
});
Then("ska jag inte se meddelandet {string}", function (text) {
  assert.ok(!this.msgs.filter(m => Core.isForMe(m, this.me, this.uid)).some(m => m.text === text));
});
Then("ska jag ha {int} olästa meddelanden", function (n) { assert.equal(Core.unreadCount(this.msgs, this.me, this.uid, 0), n); });

Given("att händelseloggen har en {string} med texten {string}", function (kind, text) {
  this.log.push({ id: "l" + this.log.length, kind, text, byName: "Bo", byRole: "bes", at: Date.UTC(2027, 5, 12, 10) });
});
Then("ska dokumentet {string} innehålla {string} under rubriken {string}", function (id, text, heading) {
  const body = this.doc(id).build();
  const start = body.indexOf("## " + heading);
  assert.ok(start >= 0, "rubriken saknas: " + heading);
  const next = body.indexOf("\n## ", start + 3);
  const section = body.slice(start, next < 0 ? undefined : next);
  assert.ok(section.includes(text), `"${text}" saknas under ${heading}`);
});
Then("ska dokumentet {string} innehålla {string}", function (id, text) { assert.ok(this.doc(id).build().includes(text)); });
Then("ska dokumentet {string} finnas", function (id) { assert.ok(this.doc(id)); });
Then("ska dokumentet {string} inte finnas", function (id) { assert.equal(this.doc(id), undefined); });

Given("att {string} har lämnat betyg {int} med förbättringen {string}", function (role, rating, improve) {
  this.aar.push({ id: "a" + this.aar.length, role, rating, improve, good: "", expected: "", happened: "", at: 1 });
});
Then("ska den gemensamma rapporten ha {int} svar och snittbetyget {float}", function (n, avg) {
  const s = Core.aarSummary(this.aar);
  assert.equal(s.n, n);
  assert.equal(s.avg.toFixed(1), avg.toFixed(1));
});

// Klubblista
Given("att ett tidigare arrangemang hade klubben {string} som {string}", function (club, type) {
  this.events = (this.events || []).concat([{ id: "old", club, clubType: type }]);
});
When("arrangören skriver klubben {string}", function (txt) {
  this.club = Core.matchClub(txt, Core.clubOptions(DATA.CLUBS, this.events || []));
});
Then("ska klubblistan innehålla {string}", function (name) {
  assert.ok(Core.clubOptions(DATA.CLUBS, this.events || []).some(c => c.name === name));
});
Then("ska klubblistan innehålla {int} länsklubbar", function (n) {
  assert.equal(Core.clubOptions(DATA.CLUBS, []).filter(c => c.type === "lans").length, n);
});
Then("ska klubben sparas som {string}", function (name) { assert.equal(this.club.name, name); });
Then("ska typen av arrangör bli {string}", function (t) { assert.equal(this.club.type, t); });
Then("ska typen av arrangör inte ändras", function () { assert.equal(this.club.type, null); });

// Roller
Given("att arrangemanget inte använder rollen {string}", function (id) { this.ev.skipRoles = (this.ev.skipRoles || []).concat(id); });
Given("att jag är {string} med rollerna {string}", function (name, list) { this.me = { name, roles: list.split(",") }; });
Then("ska rollen {string} inte finnas med i beredskapen", function (id) { assert.ok(!Core.readiness(this.ctx()).byRole.some(r => r.role === id)); });
Then("ska rollen {string} finnas med i beredskapen", function (id) { assert.ok(Core.readiness(this.ctx()).byRole.some(r => r.role === id)); });
Then("ska rollen {string} inte gå att välja", function (id) { assert.ok(!Core.usedRoles(DATA.ROLES, this.ev).some(r => r.id === id)); });
Then("ska mina roller vara {string}", function (list) { assert.deepEqual(Core.rolesOf(this.me), list.split(",")); });
Given("att arrangemanget har junior handling", function () { this.ev.handling = true; });
Then("ska rollförslaget innehålla {string}", function (list) {
  const s = Core.suggestRoles(DATA.ROLES, this.ev); list.split(",").forEach(id => assert.ok(s.includes(id), id));
});
Then("ska rollförslaget inte innehålla {string}", function (list) {
  const s = Core.suggestRoles(DATA.ROLES, this.ev); list.split(",").forEach(id => assert.ok(!s.includes(id), id));
});
When("klubben använder rollförslaget", function () {
  const s = Core.suggestRoles(DATA.ROLES, this.ev); this.ev.skipRoles = DATA.ROLES.map(r => r.id).filter(id => !s.includes(id));
});

// Arrangemangstyper
Given("ett arrangemang av typen {string} den {string}", function (kind, date) {
  this.ev = { id: "e1", name: "Test", kind, date, place: "Plan", clubType: "ras", dogs: 40, indoor: false, handling: false };
});
Then("ska typen av arrangemang vara {string}", function (k) { assert.equal(Core.kindOf(this.ev), k); });
Then("ska det finnas en uppgift för rollen {string} som nämner {string}", function (role, txt) {
  assert.ok(this.all.some(t => t.role === role && t.text.includes(txt) && Core.applies(t, this.ev)), txt);
});
Then("ska det finnas en uppgift för rollen {string} som nämner {string} och förfaller {string}", function (role, txt, d) {
  const t = this.all.find(x => x.role === role && x.text.includes(txt));
  assert.ok(t, txt); assert.equal(Core.isoDate(Core.dueOf(t, this.ev)), d);
});
Then("ska alla typer av arrangemang ha en källa", function () {
  assert.ok(DATA.KINDS.length >= 4); DATA.KINDS.forEach(k => assert.match(k.src, /^https:\/\//));
});
Then("ska alla uppgifter för andra typer än utställning länka till en källa", function () {
  const other = new Set(DATA.ROLES.filter(r => r.kind && r.kind !== "utst").map(r => r.id));
  const ts = this.all.filter(t => other.has(t.role));
  assert.ok(ts.length > 40); ts.forEach(t => assert.match(t.src, /^https:\/\//, t.id));
});

// Ja/Nej-frågor
Given("att funktionärerna i arrangemanget är:", function (table) {
  this.people = table.hashes().map(r => ({ id: "k-" + r.namn, name: r.namn, roles: r.roller.split(",") }));
  this.answers = [];
});
Given("att {string} frågar {string} till {string}", function (name, text, to) {
  this.q = { id: "q" + Date.now(), fromName: name, fromKey: "k-" + name, text, to, ask: true, at: 5000 };
});
When("{string} svarar {string}", function (name, val) {
  const key = "k-" + name;
  this.answers = this.answers.filter(a => !(a.msg === this.q.id && a.key === key)).concat({ msg: this.q.id, key, name, answer: val, at: Date.now() });
});
const qs = w => Core.answerStats(w.q, w.answers, w.people);
Then("ska frågan ha {int} mottagare", function (n) { assert.equal(qs(this).expected, n); });
Then("ska {int} inte ha svarat", function (n) { assert.equal(qs(this).missing.length, n); });
Then("ska frågan ha {int} ja och {int} nej", function (j, n) { const s = qs(this); assert.equal(s.ja, j); assert.equal(s.nej, n); });
Then("ska {string} stå bland dem som inte svarat", function (name) { assert.ok(qs(this).missing.includes(name)); });
Then("ska frågan vara klar", function () { assert.equal(qs(this).done, true); });
Then("ska frågan inte vara klar", function () { assert.equal(qs(this).done, false); });
When("frågan låses", function () { this.q = Core.closeQuestion(this.q, this.answers, this.people, 9e15); });
When("{string} med rollen {string} går med i arrangemanget", function (name, role) { this.people.push({ id: "k-" + name, name, roles: [role] }); });
