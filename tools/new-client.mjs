// Creates a ready-to-publish folder for a paying client, starting from one of the demos.
//
//   node tools/new-client.mjs <site-id> --from <demo> --api https://cabinet-save-service.<you>.workers.dev
//
// Result: clients/<site-id>/  -> push it as its own private GitHub repository,
// then connect that repository to Cloudflare Pages (see save-service/README.md).
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const site = args[0];
const opt = (name) => {
  const i = args.indexOf("--" + name);
  return i > -1 ? args[i + 1] : "";
};
const from = opt("from");
const api = opt("api").replace(/\/+$/, "");
if (!site || !/^[a-z0-9-]+$/.test(site) || !from || !api) {
  console.log("Usage: node tools/new-client.mjs <site-id> --from <demo> --api https://....workers.dev");
  console.log("  site-id : lettres minuscules, chiffres et tirets (ex. dr-gharbi)");
  console.log("  demo    : dentiste, generaliste, pediatre, gynecologue, dermatologue, ophtalmologue, cardiologue, kinesitherapeute, psychiatre, centre-medical");
  process.exit(1);
}
const demoDir = join(ROOT, "demos", from);
if (!existsSync(demoDir)) {
  console.log("Démo introuvable : " + from);
  process.exit(1);
}
const out = join(ROOT, "clients", site);
if (existsSync(out)) {
  console.log("Le dossier existe déjà : clients/" + site);
  process.exit(1);
}
mkdirSync(join(out, "admin"), { recursive: true });
mkdirSync(join(out, "photos"), { recursive: true });
mkdirSync(join(out, "assets"), { recursive: true });
for (const f of ["site.css", "site.js", "common.js", "admin.css", "admin.js"]) cpSync(join(ROOT, "assets", f), join(out, "assets", f));

const content = JSON.parse(readFileSync(join(demoDir, "content.json"), "utf8"));
content.contact.whatsapp = ""; // never ship the demo number
content.posts = []; // the doctor writes their own news
writeFileSync(join(out, "content.json"), JSON.stringify(content, null, 2) + "\n");
writeFileSync(join(out, "photos", ".gitkeep"), "");
writeFileSync(join(out, "robots.txt"), "User-agent: *\nDisallow: /admin/\n");

const page = (admin) => `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${admin ? "Espace médecin" : content.cabinet.name.fr}</title>
${admin ? '<meta name="robots" content="noindex, nofollow">\n' : ""}<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${admin ? "../" : ""}assets/${admin ? "admin" : "site"}.css">
<script>
  window.CABINET = { slug: "${site}", content: "${admin ? "../" : ""}content.json", mode: "api", api: "${api}" };
</script>
</head>
<body>
<div id="app"></div>
<script src="https://unpkg.com/lucide@0.469.0/dist/umd/lucide.min.js"></script>
<script src="${admin ? "../" : ""}assets/common.js"></script>
<script src="${admin ? "../" : ""}assets/${admin ? "admin" : "site"}.js"></script>
</body>
</html>
`;
writeFileSync(join(out, "index.html"), page(false));
writeFileSync(join(out, "admin", "index.html"), page(true));

console.log(`Dossier prêt : clients/${site}

Étapes suivantes :
  1. Remplissez content.json (nom, adresse, téléphone, WhatsApp, horaires) — ou faites-le ensuite depuis /admin.
  2. Créez le dépôt privé et envoyez le dossier :
       cd clients/${site}
       git init -b main && git add -A && git commit -m "Site ${site}"
       gh repo create ${site} --private --source . --push
  3. Cloudflare Pages : Create project > Connect to Git > ${site} (pas de commande de build, dossier "/").
  4. Créez l'accès du médecin :
       node tools/add-user.mjs ${site} <identifiant> --repo <votre-compte>/${site} --origin https://${site}.pages.dev --origin https://<domaine>.tn
`);
