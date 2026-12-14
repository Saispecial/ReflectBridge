import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
const url = (process.env.BASE_URL || "http://localhost:3000") + "/api";
function browser() {
  let cookie = "";
  return async (op, args = {}, success = true) => {
    const r = await fetch(url, {
      method: "POST",
      headers: { cookie, "Content-Type": "application/json" },
      body: JSON.stringify({ op, ...args }),
    });
    const v = await r.json();
    if (r.headers.get("set-cookie"))
      cookie = r.headers.get("set-cookie").split(";")[0];
    assert.equal(r.ok, success, JSON.stringify(v));
    return v;
  };
}
const a = browser(),
  b = browser(),
  c = browser();
const account = (role, code = "") => ({
  name: role,
  role,
  code,
  email: randomUUID() + "@example.com",
  password: randomUUID(),
});
const coach = account("Coach");
const { code } = await a("signup", coach);
await b("signup", account("Learner", "invalid"), false);
const learner = account("Learner", code);
const l = await b("signup", learner);
assert.equal((await b("load", { view: "Coach" })).role, "Learner");
await b("assign", { focus: 2, c: 1, cue: 1 }, false);
await c("signup", account("Coach"));
await c("load", { learner: l.id }, false);
const v = await a("assign", { learner: l.id, focus: 2, c: 1, cue: 1 });
const plan = v.events.at(-1).id;
assert.equal((await b("load")).events.at(-1).id, plan);
await b("journal", { note: "private journal" });
await b("chat", { message: "help with stress" });
await b("game", { game: 0, answers: [0, 0, 1] });
const answer = {
  plan,
  step: 0,
  answers: [1, 0, 1],
  reason: "This is a test explanation.",
};
await b("attempt", answer);
await b("attempt", answer, false);
await a("assign", { focus: 2, c: 1, cue: 1 }, false);
await b("attempt", { ...answer, step: 1, answers: [0, 0, 0] });
const log = (await a("load")).events;
assert.deepEqual(
  log.map((e) => e.type),
  ["plan", "game", "attempt", "attempt"],
);
assert.deepEqual(
  log.slice(1).map((e) => e.score),
  [2, 25, 100],
);
assert.equal(log.at(-1).c, 0);
await b("logout");
assert.ok((await b("load")).login);
assert.equal((await b("login", learner)).events.length, 6);
console.log(
  "PASS: role boundaries, team isolation, private data, plan locking, scoring, transfer, session persistence",
);
