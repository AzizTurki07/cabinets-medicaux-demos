// A tiny stand-in for the GitHub API, backed by a folder on disk.
// Only the endpoints the save service uses are implemented. For local testing only.
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";

export function createFakeGitHub(dir, repo = "me/site") {
  const blobs = new Map(); // sha -> Buffer
  const trees = new Map(); // sha -> Map(path -> blobSha)
  const commits = new Map(); // sha -> { tree, parents, message }
  const sha = (s) => createHash("sha1").update(s).digest("hex");
  const putBlob = (buf) => { const s = sha(Buffer.concat([Buffer.from("blob"), buf])); blobs.set(s, buf); return s; };
  const putTree = (m) => { const s = sha("tree" + JSON.stringify([...m].sort())); trees.set(s, m); return s; };

  function walk(d, m) {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p, m);
      else m.set(relative(dir, p).replace(/\\/g, "/"), putBlob(readFileSync(p)));
    }
    return m;
  }
  const t0 = putTree(walk(dir, new Map()));
  let head = sha("commit0" + t0);
  commits.set(head, { tree: t0, parents: [], message: "initial" });
  const log = [];

  function checkout() {
    const m = trees.get(commits.get(head).tree);
    // remove files that are no longer in the tree (photos and content only)
    const onDisk = walk(dir, new Map());
    for (const p of onDisk.keys()) if (!m.has(p) && (p.startsWith("photos/") || p === "content.json")) rmSync(join(dir, p));
    for (const [p, b] of m) {
      mkdirSync(dirname(join(dir, p)), { recursive: true });
      writeFileSync(join(dir, p), blobs.get(b));
    }
  }

  const json = (status, data) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });

  async function handle(req) {
    const url = new URL(req.url);
    const prefix = "/repos/" + repo;
    if (!url.pathname.startsWith(prefix)) return json(404, { message: "Not Found" });
    if (!/^Bearer .+/.test(req.headers.get("Authorization") || "")) return json(401, { message: "Bad credentials" });
    const path = url.pathname.slice(prefix.length);
    const body = req.method === "GET" ? null : await req.json();
    let m;
    if (req.method === "GET" && path === "/git/ref/heads/main") return json(200, { object: { sha: head } });
    if (req.method === "GET" && path === "/contents/content.json") {
      const c = commits.get(url.searchParams.get("ref"));
      const b = c && trees.get(c.tree).get("content.json");
      return b ? new Response(blobs.get(b)) : json(404, { message: "Not Found" });
    }
    if (req.method === "GET" && (m = path.match(/^\/git\/commits\/(\w+)$/))) {
      const c = commits.get(m[1]);
      return c ? json(200, { sha: m[1], tree: { sha: c.tree } }) : json(404, {});
    }
    if (req.method === "POST" && path === "/git/blobs") {
      return json(201, { sha: putBlob(Buffer.from(body.content, body.encoding === "base64" ? "base64" : "utf8")) });
    }
    if (req.method === "GET" && (m = path.match(/^\/git\/trees\/(\w+)$/))) {
      const t = trees.get(m[1]);
      return json(200, { tree: [...t].map(([p, s]) => ({ path: p, type: "blob", sha: s })) });
    }
    if (req.method === "POST" && path === "/git/trees") {
      const t = new Map(trees.get(body.base_tree));
      for (const e of body.tree) {
        if (e.sha === null) t.delete(e.path);
        else if (!blobs.has(e.sha)) return json(422, { message: "bad blob" });
        else t.set(e.path, e.sha);
      }
      return json(201, { sha: putTree(t) });
    }
    if (req.method === "POST" && path === "/git/commits") {
      const s = sha("commit" + body.tree + body.parents.join() + Math.random());
      commits.set(s, { tree: body.tree, parents: body.parents, message: body.message });
      return json(201, { sha: s });
    }
    if (req.method === "PATCH" && path === "/git/refs/heads/main") {
      if (commits.get(body.sha).parents[0] !== head) return json(422, { message: "Update is not a fast forward" });
      head = body.sha;
      log.push(commits.get(head).message);
      checkout();
      return json(200, { object: { sha: head } });
    }
    return json(404, { message: "Not implemented: " + req.method + " " + path });
  }

  return {
    handle,
    get head() { return head; },
    log,
    /** simulate someone else committing (for conflict tests) */
    bump() { const s = sha("other" + Math.random()); commits.set(s, { tree: commits.get(head).tree, parents: [head], message: "other" }); head = s; },
    files: () => [...trees.get(commits.get(head).tree).keys()].sort(),
    exists: (p) => existsSync(join(dir, p)),
  };
}
