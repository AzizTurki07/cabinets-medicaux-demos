# Save service: doctor login and live editing

One small Cloudflare Worker serves **all** your clients. When a doctor clicks *Enregistrer* in `/admin`:

1. The admin sends the content and any new photos to the service, along with the doctor's login token.
2. The service checks the token, then makes **one commit** in that client's GitHub repository:
   - `content.json` is updated;
   - new photos are written to `photos/`, already resized in the doctor's browser;
   - photos no longer used are removed (they stay in the history).
3. Cloudflare Pages sees the commit and republishes the site. It's live in about a minute.

Every save is a commit, so you can undo any mistake from GitHub's history.

**Security**
- Passwords are stored as PBKDF2 hashes, never in plain text.
- After login, the doctor gets a signed token that lasts 7 days.
- Login attempts are limited to 5 per minute.
- The GitHub key never leaves Cloudflare.
- Only the client's own domains are allowed to call the service.
- If two doctors save at the same time, the second one is asked to reload, so nobody overwrites the other.

---

## One-time setup (about 15 minutes)

Run these in PowerShell, from this repository's folder.

**1. Cloudflare account.** Create a free account at cloudflare.com, then log in from your computer:
```powershell
cd save-service
npx wrangler login
```

**2. GitHub token.** On github.com: Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
- Repository access: *All repositories*, or select your client repositories one by one (then add each new client's repository here).
- Permissions → Repository permissions → **Contents: Read and write**. Nothing else.
- Copy the token and note when it expires (set a calendar reminder to renew it).

**3. Deploy the service and store its secrets.**
```powershell
npx wrangler deploy
```
```powershell
npx wrangler secret put GITHUB_TOKEN
```
Paste the GitHub token when asked. Then generate a random session secret:
```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))" | npx wrangler secret put SESSION_SECRET
```
`wrangler deploy` prints your service address, something like `https://cabinet-save-service.<you>.workers.dev`. Keep it: every client site needs it.

---

## For each new client

**1. Create the site folder** from the closest demo:
```powershell
node tools/new-client.mjs dr-gharbi --from dentiste --api https://cabinet-save-service.<you>.workers.dev
```
This creates `clients/dr-gharbi/`. The demo's WhatsApp number and posts are removed. Fill in the real details in `content.json` now, or later from `/admin`.

**2. Push it as a private repository:**
```powershell
cd clients/dr-gharbi
git init -b main; git add -A; git commit -m "Site dr-gharbi"
gh repo create dr-gharbi --private --source . --push
```

**3. Publish on Cloudflare Pages.** Dashboard → Workers & Pages → Create → Pages → *Connect to Git* → pick `dr-gharbi`. Leave the build command empty and set the output directory to `/`. Then go to *Custom domains*, add `dr-gharbi.tn`, and follow the DNS instructions (this is when the doctor changes the domain's name servers to Cloudflare).

**4. Create the doctor's login** (from the main folder):
```powershell
node tools/add-user.mjs dr-gharbi gharbi --repo AzizTurki07/dr-gharbi --origin https://dr-gharbi.tn --origin https://www.dr-gharbi.tn --origin https://dr-gharbi.pages.dev
```
A random password is printed: give it to the doctor. For a group practice, run it once per doctor (`mejri`, `bouaziz`, …).

**5. Send the updated configuration to Cloudflare:**
```powershell
cd save-service
Get-Content sites.json -Raw | npx wrangler secret put SITES_JSON
```
`sites.json` holds the password hashes. It stays on your computer and is never committed (it's in `.gitignore`). **Back it up** somewhere private.

**Forgotten password:** run step 4 again with the same site and user name (only `site` and `user` are needed), then step 5.

---

## Testing on your computer

- Automated tests: `node save-service/dev/test.mjs`
- Try the real admin without Cloudflare or GitHub: create a client folder with `--api http://localhost:8788`, then run
  `node save-service/dev/dev-server.mjs clients/<site> 8788` and serve the main folder with `python -m http.server 8737`.
  Open `http://localhost:8737/clients/<site>/admin/` and log in as `test` / `test-password-123`. Saves are written straight into the folder.

## Costs

Free. The Workers free plan allows 100,000 requests a day, and Cloudflare Pages is free too.
