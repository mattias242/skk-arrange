const { Given, When, Then, Before } = require("@cucumber/cucumber");
const assert = require("node:assert/strict");
const { makeEnv } = require("../../tests/d1");

const api = () => import("../../worker/api.mjs");
async function call(w, method, path, body, key) {
  const { handleApi } = await api();
  const init = { method, headers: { "content-type": "application/json" } };
  if (key) init.headers["x-space"] = key;
  if (body) init.body = JSON.stringify(body);
  const res = await handleApi(new Request("https://test.local" + path, init), w.env);
  w.status = res.status;
  return res.status < 300 ? res.json() : null;
}

Before(function () { this.env = makeEnv(); this.since = {}; this.got = {}; });

When("någon skapar ett klubbrum", async function () { this.space = await call(this, "POST", "/api/space"); });
Given("ett klubbrum", async function () { this.key = (await call(this, "POST", "/api/space")).key; });
Then("ska klubbrummet få en nyckel med minst {int} tecken", function (n) { assert.ok(this.space.key.length >= n); });

When("någon synkar med nyckeln {string}", async function (k) { await call(this, "GET", "/api/sync?since=0", null, k); });
Then("ska servern svara {int}", function (code) { assert.equal(this.status, code); });

When("funktionär A sparar {string} {string} med namnet {string}", async function (path, id, name) {
  await call(this, "PUT", "/api/doc", { path, id, data: { name } }, this.key);
});
When("funktionär A tar bort {string} {string}", async function (path, id) {
  await call(this, "DELETE", "/api/doc", { path, id }, this.key);
});
async function sync(w, who, key) {
  const r = await call(w, "GET", "/api/sync?since=" + (w.since[who] || 0), null, key);
  w.since[who] = r.now; w.got[who] = r.rows;
}
When("funktionär B synkar", async function () { await sync(this, "B", this.key); });
When("funktionär B synkar igen", async function () { await new Promise(r => setTimeout(r, 5)); await sync(this, "B", this.key); });
When("någon i ett annat klubbrum synkar", async function () {
  const other = (await call(this, "POST", "/api/space")).key;
  await sync(this, "C", other);
});
const find = (rows, path, id) => (rows || []).find(r => r.path === path && r.id === id);
Then("ska B se {string} {string} med namnet {string}", function (path, id, name) {
  assert.equal(find(this.got.B, path, id).data.name, name);
});
Then("ska B ha fått {int} ändring", function (n) { assert.equal(this.got.B.length, n); });
Then("ska B se att {string} {string} är borttagen", function (path, id) {
  const r = find(this.got.B, path, id); assert.ok(r); assert.equal(r.deleted, true); assert.equal(r.data, null);
});
Then("ska den inte se {string} {string}", function (path, id) { assert.equal(find(this.got.C, path, id), undefined); });
