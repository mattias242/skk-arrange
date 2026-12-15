const test = require("node:test");
const assert = require("node:assert/strict");
const { Core, DATA } = require("./load");

const ev = { id: "e", name: "Test", date: "2027-06-12", clubType: "lans", dogs: 500, indoor: false, handling: false };
const all = Core.buildTasks(DATA.ROLES, DATA.TASKS);

test("datum tolkas lokalt och räknas i hela dagar", () => {
  const d = Core.parseD("2027-06-12");
  assert.equal(d.getDate(), 12);
  assert.equal(Core.isoDate(Core.addD(d, -7)), "2027-06-05");
  assert.equal(Core.diffD(Core.parseD("2027-06-12"), Core.parseD("2027-06-02")), 10);
  assert.equal(Core.parseD(""), null);
});

test("alla uppgifter får stabila id:n roll-index och giltig fas", () => {
  assert.equal(all[0].id, DATA.ROLES[0].id + "-0");
  assert.equal(new Set(all.map(t => t.id)).size, all.length);
  for (const t of all) assert.ok(["f", "u", "e"].includes(t.ph), t.id);
  for (const t of all) assert.ok(t.text.length > 10, t.id);
});

test("varje roll i TASKS finns i ROLES", () => {
  for (const r of Object.keys(DATA.TASKS)) assert.ok(DATA.ROLES.some(x => x.id === r), r);
});

test("flaggan x döljer en utgången uppgift", () => {
  assert.equal(Core.applies({ fl: "x" }, ev), false);
});

test("handling-uppgifter gäller bara när handling arrangeras", () => {
  const t = all.find(x => x.fl.includes("H"));
  assert.equal(Core.applies(t, ev), false);
  assert.equal(Core.applies(t, Object.assign({}, ev, { handling: true })), true);
});

test("uppgifter under dagen förfaller på utställningsdagen", () => {
  const t = all.find(x => x.ph === "u");
  assert.equal(Core.isoDate(Core.dueOf(t, ev)), "2027-06-12");
});

test("stats räknar andel klara", () => {
  const list = all.slice(0, 4);
  const s = Core.stats(list, { [list[0].id]: { done: true } });
  assert.deepEqual(s, { n: 4, done: 1, p: 25 });
  assert.deepEqual(Core.stats([], {}), { n: 0, done: 0, p: 0 });
});

test("egna meddelanden räknas inte som olästa och gamla inte heller", () => {
  const me = { name: "A", role: "kom" };
  const msgs = [
    { to: "all", fromKey: "me", at: 5 },
    { to: "kom", fromKey: "x", at: 5 },
    { to: "kom", fromKey: "x", at: 1 }
  ];
  assert.equal(Core.unreadCount(msgs, me, "me", 2), 1);
});

test("aarSummary hanterar svar utan betyg", () => {
  const s = Core.aarSummary([{ role: "kom", rating: 0 }, { role: "rs", rating: 5 }]);
  assert.equal(s.n, 2);
  assert.equal(s.avg, 5);
  assert.equal(Core.aarSummary([]).avg, 0);
});

test("dokument escapas inte men innehåller arrangemangets namn", () => {
  const docs = Core.documents({ ev, checks: {}, log: [], aar: [], all, roles: DATA.ROLES, logKinds: DATA.LOGKINDS, today: Core.parseD("2027-06-20") });
  for (const d of docs) assert.ok(d.build().includes("Test"), d.id);
});

test("clubOptions slår ihop länsklubbar och tidigare klubbar utan dubbletter", () => {
  const opts = Core.clubOptions([{ name: "A Kennelklubb", type: "lans" }], [{ club: "a kennelklubb", clubType: "ras" }, { club: "B-klubben", clubType: "special" }, { club: "" }]);
  assert.deepEqual(opts.map(c => c.name), ["A Kennelklubb", "B-klubben"]);
  assert.equal(opts[0].type, "lans");
});

test("matchClub normaliserar blanksteg och versaler", () => {
  const opts = [{ name: "Västra Kennelklubben", type: "lans" }];
  assert.deepEqual(Core.matchClub(" västra   kennelklubben", opts), { name: "Västra Kennelklubben", type: "lans" });
  assert.deepEqual(Core.matchClub("Okänd  klubb ", opts), { name: "Okänd klubb", type: null });
  assert.deepEqual(Core.matchClub("", opts), { name: "", type: null });
});

test("Store i serverläge: ändringar och borttagningar läggs i cachen per samling", () => {
  global.window.addEventListener = global.window.addEventListener || (() => {});
  require("../js/store.js");
  const c = {};
  const t = window.Store._applyRows(c, [{ path: "events", id: "e1", data: { name: "A" } }, { path: "events/e1/msgs", id: "m1", data: { t: "Hej" } }]);
  assert.deepEqual([...t].sort(), ["events", "events/e1/msgs"]);
  window.Store._applyRows(c, [{ path: "events/e1/msgs", id: "m1", deleted: true, data: null }, { path: "events", id: "e1", data: { name: "B" } }]);
  assert.deepEqual(c, { events: { e1: { name: "B" } }, "events/e1/msgs": {} });
});
