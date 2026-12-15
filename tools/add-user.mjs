// Creates (or resets) a doctor's login and prints the updated SITES_JSON.
//
//   node tools/add-user.mjs <site> <user> [password] [--repo owner/name] [--origin https://dr-x.tn]...
//
// - Without a password, a random one is generated and printed (give it to the doctor).
// - Reads the current configuration from save-service/sites.json (created if missing; it is
//   git-ignored because it holds password hashes), updates it, and prints the command that
//   uploads it to Cloudflare.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { webcrypto as crypto } from "node:crypto";
import { hashPassword } from "../save-service/worker.js";

const FILE = join(dirname(fileURLToPath(import.meta.url)), "..", "save-service", "sites.json");
const args = process.argv.slice(2);
const flags = { origin: [] };
const pos = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--repo") flags.repo = args[++i];
  else if (args[i] === "--origin") flags.origin.push(args[++i]);
  else if (args[i] === "--branch") flags.branch = args[++i];
  else pos.push(args[i]);
}
const [site, rawUser, given] = pos;
if (!site || !rawUser) {
  console.log("Usage: node tools/add-user.mjs <site> <user> [password] [--repo owner/name] [--origin https://...]");
  process.exit(1);
}
const user = rawUser.trim().toLowerCase();

function randomPassword() {
  const alphabet = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("").replace(/(.{4})(?!$)/g, "$1-");
}
const password = given || randomPassword();
if (password.length < 10) {
  console.log("Choisissez un mot de passe d'au moins 10 caractères.");
  process.exit(1);
}

const sites = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {};
const s = (sites[site] = sites[site] || { repo: "", branch: "main", origins: [], users: {} });
if (flags.repo) s.repo = flags.repo;
if (flags.branch) s.branch = flags.branch;
for (const o of flags.origin) if (!s.origins.includes(o)) s.origins.push(o.replace(/\/+$/, ""));
const salt = Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString("base64");
s.users[user] = { salt, hash: await hashPassword(password, salt), iterations: 100000 };
writeFileSync(FILE, JSON.stringify(sites, null, 2) + "\n");

console.log(`\nSite      : ${site}  (repo: ${s.repo || "— à définir avec --repo"})`);
console.log(`Identifiant : ${user}`);
console.log(`Mot de passe: ${password}${given ? "" : "   <- à donner au médecin"}`);
if (!s.repo) console.log("\n⚠ Ajoutez --repo propriétaire/nom-du-depot");
if (!s.origins.length) console.log("⚠ Ajoutez --origin https://adresse-du-site");
console.log(`\nConfiguration enregistrée dans save-service/sites.json. Pour l'envoyer à Cloudflare :`);
console.log(`  cd save-service && npx wrangler secret put SITES_JSON < sites.json\n`);
