// Automated tests for the save service, against the fake GitHub.  Run: node save-service/dev/test.mjs
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import worker, { hashPassword } from "../worker.js";
import { createFakeGitHub } from "./fake-github.mjs";

const dir = mkdtempSync(join(tmpdir(), "cab-test-"));
mkdirSync(join(dir, "photos"));
writeFileSync(join(dir, "content.json"), JSON.stringify({ cabinet: { name: { fr: "Test" } }, meta: { heroImage: "photos/old.jpg" } }));
writeFileSync(join(dir, "photos", "old.jpg"), "old");
writeFileSync(join(dir, "index.html"), "<html>");

const gh = createFakeGitHub(dir, "me/site");
const realFetch = globalThis.fetch;
globalThis.fetch = (url, init) => (String(url).startsWith("https://api.github.com/") ? gh.handle(new Request(url, init)) : realFetch(url, init));

const salt = Buffer.from("0123456789abcdef").toString("base64");
const env = {
  GITHUB_TOKEN: "test-token",
  SESSION_SECRET: "secret-for-tests",
  SITES_JSON: JSON.stringify({
    "dr-test": { repo: "me/site", branch: "main", origins: ["https://dr-test.tn"], users: { amira: { salt, hash: await hashPassword("bon-mot-de-passe", salt) } } },
  }),
};
const ORIGIN = "https://dr-test.tn";
async function call(method, path, body, token, origin = ORIGIN) {
  const res = await worker.fetch(
    new Request("https://svc.example" + path, {
      method,
      headers: { "Content-Type": "application/json", Origin: origin, ...(token ? { Authorization: "Bearer " + token } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    }),
    env
  );
  return { status: res.status, data: await res.json().catch(() => null), headers: res.headers };
}

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log("✓ " + name);
}

const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
let token;

await test("wrong password is refused", async () => {
  const r = await call("POST", "/login", { site: "dr-test", user: "amira", password: "faux" });
  assert.equal(r.status, 401);
});
await test("unknown user is refused", async () => {
  const r = await call("POST", "/login", { site: "dr-test", user: "nobody", password: "bon-mot-de-passe" });
  assert.equal(r.status, 401);
});
await test("correct login returns a token (user name is case-insensitive)", async () => {
  const r = await call("POST", "/login", { site: "dr-test", user: " Amira ", password: "bon-mot-de-passe" });
  assert.equal(r.status, 200);
  assert.ok(r.data.token);
  token = r.data.token;
});
await test("CORS allows the site's own address only", async () => {
  const ok = await call("POST", "/login", { site: "dr-test", user: "x", password: "y" }, null, ORIGIN);
  assert.equal(ok.headers.get("Access-Control-Allow-Origin"), ORIGIN);
  const bad = await call("POST", "/login", { site: "dr-test", user: "x", password: "y" }, null, "https://evil.example");
  assert.equal(bad.headers.get("Access-Control-Allow-Origin"), null);
});
await test("reading content needs a valid token", async () => {
  assert.equal((await call("GET", "/content?site=dr-test")).status, 401);
  assert.equal((await call("GET", "/content?site=dr-test", null, token + "x")).status, 401);
  const r = await call("GET", "/content?site=dr-test", null, token);
  assert.equal(r.status, 200);
  assert.equal(r.data.content.cabinet.name.fr, "Test");
  assert.equal(r.data.sha, gh.head);
});
await test("a token for one site cannot be used on another", async () => {
  const r = await call("GET", "/content?site=other-site", null, token);
  assert.equal(r.status, 403);
});
await test("save writes content.json and the new photo as a file, removes unused photo", async () => {
  const base = gh.head;
  const content = { cabinet: { name: { fr: "Nouveau nom" } }, meta: { heroImage: "photos/2026-12-16-abc.png" } };
  const r = await call("POST", "/save", { site: "dr-test", content, images: { "photos/2026-12-16-abc.png": PNG }, baseSha: base }, token);
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.notEqual(gh.head, base);
  assert.deepEqual(gh.files(), ["content.json", "index.html", "photos/2026-12-16-abc.png"]);
  assert.equal(JSON.parse(readFileSync(join(dir, "content.json"), "utf8")).cabinet.name.fr, "Nouveau nom");
  assert.equal(readFileSync(join(dir, "photos/2026-12-16-abc.png")).subarray(1, 4).toString(), "PNG");
  assert.ok(!gh.exists("photos/old.jpg"));
  assert.match(gh.log.at(-1), /amira/);
});
await test("photos embedded in content are refused", async () => {
  const r = await call("POST", "/save", { site: "dr-test", content: { meta: { heroImage: PNG } }, images: {}, baseSha: gh.head }, token);
  assert.equal(r.status, 400);
});
await test("bad photo names are refused", async () => {
  const r = await call("POST", "/save", { site: "dr-test", content: { a: "../index.html" }, images: { "../index.html": PNG }, baseSha: gh.head }, token);
  assert.equal(r.status, 400);
  assert.equal(readFileSync(join(dir, "index.html"), "utf8"), "<html>");
});
await test("a save based on an old version is refused (two doctors editing)", async () => {
  const old = gh.head;
  gh.bump();
  const r = await call("POST", "/save", { site: "dr-test", content: { x: 1 }, images: {}, baseSha: old }, token);
  assert.equal(r.status, 409);
});
await test("an expired token is refused", async () => {
  const [body] = token.split(".");
  const p = JSON.parse(Buffer.from(body, "base64url").toString());
  p.exp = Date.now() - 1000;
  const forged = Buffer.from(JSON.stringify(p)).toString("base64url") + "." + token.split(".")[1];
  assert.equal((await call("GET", "/content?site=dr-test", null, forged)).status, 401);
});

console.log(`\n${passed} tests passed`);
