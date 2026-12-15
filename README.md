# Sites for doctors' practices — demos

Plain HTML, CSS and JavaScript. No build step, so it can be hosted on GitHub Pages.

## Folder structure

```
index.html              Showcase page (all demos and the offers)
assets/site.css         The 4 themes: clinique, chaleur, doux, elegance
assets/site.js          Renders a site from content.json
assets/admin.js / .css  Doctor area (admin panel)
assets/common.js        Shared helpers (languages, hours, saving)
demos/<specialty>/      One demo: content.json + index.html + admin/
tools/build-demos.mjs   Regenerates the demos (node tools/build-demos.mjs)
```

All of a cabinet's content lives in **one `content.json` file**: texts in FR and EN, doctors, sections, news posts, hours and contact details.

Pages (same `index.html`, chosen by the URL):
- `./` home page
- `./?actualites` news list (`./?actualites=congres` filters by type)
- `./?article=<id>` one news post
- `./?medecin=<id>` a doctor's own page (group practices)

## Preview on your computer

```
python -m http.server 8737
```
Then open http://localhost:8737

## Demos

- In `tools/build-demos.mjs`, set `DEMO_WHATSAPP` to your own number. A doctor who tries the form during a demo will then see the request arrive on your phone.
- The doctor area works in **demo mode**: changes stay in the browser only, so each visitor can try it without breaking anything. The "Réinitialiser la démo" button restores the original content.

## Making a client's site

1. Copy `assets/` and one `demos/<specialty>/` folder into a new repository.
2. Edit its `content.json` (or use the doctor area, then "Exporter").
3. Turn on GitHub Pages, then connect the domain (`.tn` or `.com`).

## Doctor area for real clients (still to do)

GitHub Pages serves static files only. For a doctor's changes to go live, the admin needs a small save service, such as a free Cloudflare Worker. The service checks the doctor's password, then commits `content.json` to the repository through the GitHub API, and the site updates within about a minute. The admin already supports this mode:

```js
window.CABINET = { slug: "dr-x", content: "content.json", mode: "api", api: "https://<worker>/save" };
```
