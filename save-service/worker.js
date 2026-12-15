/**
 * Save service for the doctors' admin panel (Cloudflare Worker).
 *
 *   POST /login    { site, user, password }        -> { token, expires }
 *   GET  /content?site=...   (Bearer token)         -> { content, sha }
 *   POST /save     { site, content, images, baseSha } (Bearer token) -> { sha }
 *
 * Each save becomes one commit in the site's GitHub repository:
 * content.json is updated, new photos are written to photos/, and photos
 * that are no longer used are removed. Cloudflare Pages then republishes.
 *
 * Secrets (wrangler secret put ...):
 *   GITHUB_TOKEN    fine-grained token, "Contents: read and write" on the client repos
 *   SESSION_SECRET  long random string used to sign login tokens
 *   SITES_JSON      configuration of every client site (see README.md)
 * Optional binding: LOGIN_LIMITER (Cloudflare rate limiting) to slow down password guessing.
 */

const TOKEN_DAYS = 7;
const PBKDF2_ITERATIONS = 100000; // maximum allowed by Workers
const MAX_CONTENT_BYTES = 1_000_000;
const MAX_IMAGE_BYTES = 5_000_000;
const MAX_IMAGES_PER_SAVE = 40;
const PHOTO_PATH = /^photos\/[a-z0-9][a-z0-9-]{0,80}\.(jpg|png|webp)$/;
const DATA_URL = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/;

/* ---------------- helpers ---------------- */
const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const b64url = (s) => btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64url = (s) => atob(s.replace(/-/g, "+").replace(/_/g, "/"));
function utf8ToB64(str) {
  const bytes = enc.encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function hashPassword(password, saltB64, iterations = PBKDF2_ITERATIONS) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const salt = Uint8Array.from(atob(saltB64), (c) => c.charCodeAt(0));
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return b64(bits);
}

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)))));
}
async function makeToken(env, payload) {
  const body = b64url(JSON.stringify(payload));
  return body + "." + (await hmac(env.SESSION_SECRET, body));
}
async function readToken(env, req, site) {
  const auth = req.headers.get("Authorization") || "";
  const tok = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const [body, sig] = tok.split(".");
  if (!body || !sig) throw new HttpError(401, "Veuillez vous connecter.");
  if (!timingSafeEqual(sig, await hmac(env.SESSION_SECRET, body))) throw new HttpError(401, "Session invalide, reconnectez-vous.");
  let p;
  try {
    p = JSON.parse(unb64url(body));
  } catch {
    throw new HttpError(401, "Session invalide, reconnectez-vous.");
  }
  if (p.site !== site) throw new HttpError(403, "Accès refusé pour ce site.");
  if (Date.now() > p.exp) throw new HttpError(401, "Session expirée, reconnectez-vous.");
  return p;
}

function sites(env) {
  try {
    return JSON.parse(env.SITES_JSON || "{}");
  } catch {
    throw new HttpError(500, "Configuration SITES_JSON invalide.");
  }
}
function siteConfig(env, id) {
  const s = sites(env)[id];
  if (!s) throw new HttpError(404, "Site inconnu.");
  return s;
}

/* ---------------- GitHub ---------------- */
function gh(env, repo) {
  const base = "https://api.github.com/repos/" + repo;
  return async function call(method, path, body, accept) {
    const res = await fetch(base + path, {
      method,
      headers: {
        Authorization: "Bearer " + env.GITHUB_TOKEN,
        Accept: accept || "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "cabinet-save-service",
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const text = await res.text();
      const err = new HttpError(res.status === 422 || res.status === 409 ? 409 : 502, "GitHub " + res.status + ": " + text.slice(0, 200));
      err.github = res.status;
      throw err;
    }
    return accept && accept.includes("raw") ? res.text() : res.json();
  };
}

/** Collect every "photos/..." path referenced in the content. */
function referencedPhotos(content) {
  const out = new Set();
  (function walk(v) {
    if (typeof v === "string") {
      if (PHOTO_PATH.test(v)) out.add(v);
    } else if (v && typeof v === "object") for (const k in v) walk(v[k]);
  })(content);
  return out;
}

/* ---------------- handlers ---------------- */
async function login(env, req, body) {
  const site = String(body.site || "");
  const user = String(body.user || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (env.LOGIN_LIMITER) {
    const ip = req.headers.get("CF-Connecting-IP") || "unknown";
    const { success } = await env.LOGIN_LIMITER.limit({ key: site + ":" + ip });
    if (!success) throw new HttpError(429, "Trop de tentatives. Réessayez dans une minute.");
  }
  const cfg = siteConfig(env, site);
  const u = (cfg.users || {})[user];
  // Always run the hash so a wrong user name takes as long as a wrong password.
  const hash = await hashPassword(password, u ? u.salt : "AAAAAAAAAAAAAAAAAAAAAA==", u && u.iterations ? u.iterations : PBKDF2_ITERATIONS);
  if (!u || !timingSafeEqual(hash, u.hash)) throw new HttpError(401, "Identifiant ou mot de passe incorrect.");
  const exp = Date.now() + TOKEN_DAYS * 86400000;
  return { token: await makeToken(env, { site, user, exp }), expires: exp, name: u.name || user };
}

async function getContent(env, req, url) {
  const site = url.searchParams.get("site") || "";
  await readToken(env, req, site);
  const cfg = siteConfig(env, site);
  const call = gh(env, cfg.repo);
  const ref = await call("GET", "/git/ref/heads/" + (cfg.branch || "main"));
  const sha = ref.object.sha;
  const raw = await call("GET", "/contents/content.json?ref=" + sha, null, "application/vnd.github.raw+json");
  return { content: JSON.parse(raw), sha };
}

async function save(env, req, body) {
  const site = String(body.site || "");
  const who = await readToken(env, req, site);
  const cfg = siteConfig(env, site);
  const content = body.content;
  const images = body.images || {};

  // ---- validation ----
  if (!content || typeof content !== "object" || Array.isArray(content)) throw new HttpError(400, "Contenu invalide.");
  const json = JSON.stringify(content, null, 2) + "\n";
  if (json.length > MAX_CONTENT_BYTES) throw new HttpError(413, "Contenu trop volumineux.");
  if (json.includes('"data:')) throw new HttpError(400, "Les photos doivent être envoyées séparément.");
  const used = referencedPhotos(content);
  const paths = Object.keys(images);
  if (paths.length > MAX_IMAGES_PER_SAVE) throw new HttpError(413, "Trop de photos en une fois (max " + MAX_IMAGES_PER_SAVE + ").");
  for (const p of paths) {
    if (!PHOTO_PATH.test(p)) throw new HttpError(400, "Nom de photo invalide : " + p);
    if (!used.has(p)) throw new HttpError(400, "Photo non utilisée : " + p);
    const m = DATA_URL.exec(images[p]);
    if (!m) throw new HttpError(400, "Format de photo non accepté : " + p);
    if (m[2].length * 0.75 > MAX_IMAGE_BYTES) throw new HttpError(413, "Photo trop lourde : " + p);
  }

  // ---- one commit with everything ----
  const call = gh(env, cfg.repo);
  const branch = cfg.branch || "main";
  const ref = await call("GET", "/git/ref/heads/" + branch);
  const head = ref.object.sha;
  if (body.baseSha && body.baseSha !== head)
    throw new HttpError(409, "Le site a été modifié entre-temps (par un autre médecin ?). Rechargez la page pour récupérer la dernière version.");
  const commit = await call("GET", "/git/commits/" + head);

  const tree = [];
  for (const p of paths) {
    const blob = await call("POST", "/git/blobs", { content: DATA_URL.exec(images[p])[2], encoding: "base64" });
    tree.push({ path: p, mode: "100644", type: "blob", sha: blob.sha });
  }
  const cblob = await call("POST", "/git/blobs", { content: utf8ToB64(json), encoding: "base64" });
  tree.push({ path: "content.json", mode: "100644", type: "blob", sha: cblob.sha });

  // remove photos nobody uses any more (they stay in the history)
  const existing = await call("GET", "/git/trees/" + commit.tree.sha + "?recursive=1");
  for (const e of existing.tree || [])
    if (e.type === "blob" && PHOTO_PATH.test(e.path) && !used.has(e.path) && !images[e.path])
      tree.push({ path: e.path, mode: "100644", type: "blob", sha: null });

  const newTree = await call("POST", "/git/trees", { base_tree: commit.tree.sha, tree });
  const newCommit = await call("POST", "/git/commits", {
    message: "Mise à jour depuis l'espace médecin (" + who.user + ")",
    tree: newTree.sha,
    parents: [head],
  });
  try {
    await call("PATCH", "/git/refs/heads/" + branch, { sha: newCommit.sha, force: false });
  } catch (e) {
    if (e.github === 422) throw new HttpError(409, "Le site a été modifié entre-temps. Rechargez la page.");
    throw e;
  }
  return { sha: newCommit.sha, photos: paths.length };
}

/* ---------------- entry ---------------- */
function corsHeaders(env, req) {
  const origin = req.headers.get("Origin") || "";
  let allowed = false;
  try {
    const all = Object.values(sites(env)).flatMap((s) => s.origins || []);
    allowed = all.includes(origin) || (env.ALLOW_LOCALHOST === "1" && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
  } catch {}
  return allowed
    ? {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400",
        Vary: "Origin",
      }
    : { Vary: "Origin" };
}

export default {
  async fetch(req, env) {
    const cors = corsHeaders(env, req);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const reply = (status, data) =>
      new Response(JSON.stringify(data), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
    try {
      if (!env.GITHUB_TOKEN || !env.SESSION_SECRET) throw new HttpError(500, "Service non configuré.");
      const url = new URL(req.url);
      if (req.method === "GET" && url.pathname === "/") return reply(200, { ok: true, service: "cabinet-save-service" });
      if (req.method === "GET" && url.pathname === "/content") return reply(200, await getContent(env, req, url));
      if (req.method === "POST") {
        let body;
        try {
          body = await req.json();
        } catch {
          throw new HttpError(400, "Requête invalide.");
        }
        if (url.pathname === "/login") return reply(200, await login(env, req, body));
        if (url.pathname === "/save") return reply(200, await save(env, req, body));
      }
      throw new HttpError(404, "Introuvable.");
    } catch (e) {
      const status = e.status || 500;
      return reply(status, { error: status >= 500 && !e.status ? "Erreur interne." : e.message });
    }
  },
};
