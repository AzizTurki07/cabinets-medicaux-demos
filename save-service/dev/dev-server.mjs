// Runs the save service locally against a fake GitHub that writes into a client folder,
// so you can try the real admin (login, save, photos) without Cloudflare or GitHub.
//
//   node save-service/dev/dev-server.mjs clients/<site-id> [port]
//
// Login: user "test", password "test-password-123". Serve the client folder with any static
// server on http://localhost (e.g. python -m http.server) and open /admin/.
import { createServer } from "node:http";
import { resolve, basename } from "node:path";
import worker, { hashPassword } from "../worker.js";
import { createFakeGitHub } from "./fake-github.mjs";

const dir = resolve(process.argv[2] || "");
const port = Number(process.argv[3] || 8788);
const site = basename(dir);
const gh = createFakeGitHub(dir, "local/" + site);
const realFetch = globalThis.fetch;
globalThis.fetch = (url, init) => (String(url).startsWith("https://api.github.com/") ? gh.handle(new Request(url, init)) : realFetch(url, init));

const salt = Buffer.from("local-dev-salt!!").toString("base64");
const env = {
  GITHUB_TOKEN: "local",
  SESSION_SECRET: "local-dev-secret",
  ALLOW_LOCALHOST: "1",
  SITES_JSON: JSON.stringify({ [site]: { repo: "local/" + site, branch: "main", origins: [], users: { test: { salt, hash: await hashPassword("test-password-123", salt) } } } }),
};

createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const r = await worker.fetch(
    new Request("http://localhost:" + port + req.url, {
      method: req.method,
      headers: req.headers,
      body: ["GET", "HEAD", "OPTIONS"].includes(req.method) ? undefined : Buffer.concat(chunks),
    }),
    env
  );
  res.writeHead(r.status, Object.fromEntries(r.headers));
  res.end(Buffer.from(await r.arrayBuffer()));
  if (req.method === "POST") console.log(req.method, req.url, r.status, gh.log.at(-1) || "");
}).listen(port, () => console.log(`Save service (local) on http://localhost:${port} for site "${site}" — user: test / test-password-123`));
