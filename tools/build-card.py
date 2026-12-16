"""Builds the business card: carte-visite/carte.html (+ PDF and PNGs with tools/export-card.ps1).

Run:  python tools/build-card.py
Needs: pip install segno
Card: 85 x 55 mm (standard), with 3 mm bleed on each side for the printer.
"""
from pathlib import Path
import segno

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "carte-visite"
OUT.mkdir(exist_ok=True)

ME = {
    "name": "Mohamed Aziz Turki",
    "role": "Sites web pour cabinets médicaux",
    "phone": "+216 94 827 584",
    "email": "mohamedazizturki74@gmail.com",
    "place": "Tunisie",
    "url": "https://azizturki07.github.io/cabinets-medicaux-demos/",
    "url_short": "azizturki07.github.io/cabinets-medicaux-demos",
    "initials": "MAT",
    "offer": ["Site bilingue français / anglais", "Rendez-vous par WhatsApp", "Espace médecin pour modifier le site"],
}
INK = "#123c33"     # deep green
PAPER = "#f6f1e7"   # warm paper
GOLD = "#c9a45c"

qr = segno.make(ME["url"], error="q")
qr_svg = qr.svg_inline(scale=1, border=0, dark=INK, light=None, omitsize=True)
qr.save(str(OUT / "qr-demos.png"), scale=20, border=4, dark=INK)  # for reuse elsewhere
qr.save(str(OUT / "qr-demos.svg"), scale=10, border=4, dark=INK)

html = f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Carte de visite — {ME['name']}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  /* 85 x 55 mm trim + 3 mm bleed = 91 x 61 mm */
  @page {{ size: 91mm 61mm; margin: 0; }}
  :root {{ --ink: {INK}; --paper: {PAPER}; --gold: {GOLD}; }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{ background: #ddd; }}
  body {{ font-family: "Inter", system-ui, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
  .sheet {{ width: 91mm; height: 61mm; position: relative; overflow: hidden; page-break-after: always; break-after: page; }}
  .sheet:last-child {{ page-break-after: auto; break-after: auto; }}
  /* safe area: 3 mm bleed + 4.5 mm margin */
  .safe {{ position: absolute; inset: 7.5mm; }}

  /* ---------- FRONT ---------- */
  .front {{ background: var(--paper); color: var(--ink); }}
  .front .edge {{ position: absolute; left: 0; top: 0; bottom: 0; width: 7mm; background: var(--ink); }}
  .front .edge::after {{ content: ""; position: absolute; right: 0; top: 0; bottom: 0; width: 0.6mm; background: var(--gold); }}
  .front .safe {{ left: 13mm; }}
  .mono {{ display: grid; place-items: center; border-radius: 50%; font-family: "Fraunces", serif; font-weight: 600; letter-spacing: 0.04em; line-height: 1; }}
  .front .mono {{ position: absolute; right: 0; top: -1mm; width: 10mm; height: 10mm; border: 0.3mm solid var(--gold); color: var(--gold); font-size: 7pt; }}
  .front ul {{ list-style: none; margin-top: 4.2mm; display: grid; gap: 1.5mm; font-size: 6.8pt; }}
  .front li {{ display: flex; align-items: center; gap: 2mm; }}
  .front li::before {{ content: ""; width: 1.3mm; height: 1.3mm; border-radius: 50%; background: var(--gold); flex: none; }}
  .front h1 {{ font-family: "Fraunces", serif; font-weight: 600; font-size: 14.5pt; letter-spacing: -0.01em; line-height: 1.1; }}
  .front .role {{ margin-top: 1.6mm; font-size: 6.2pt; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--ink); opacity: 0.75; }}
  .front .rule {{ width: 10mm; height: 0.35mm; background: var(--gold); margin: 3.2mm 0 0; }}
  .front dl {{ position: absolute; left: 0; right: 0; bottom: 0; padding-top: 2.6mm; border-top: 0.2mm solid rgba(18,60,51,.15); display: grid; grid-template-columns: auto 1fr; gap: 1.1mm 3mm; font-size: 7.2pt; align-items: baseline; }}
  .front dt {{ font-size: 5.4pt; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.55; }}
  .front dd {{ font-weight: 500; }}

  /* ---------- BACK ---------- */
  .back {{ background: var(--ink); color: var(--paper); }}
  .back .safe {{ display: grid; grid-template-columns: 1fr 27mm; gap: 5mm; align-items: center; }}
  .back .mono {{ width: 11mm; height: 11mm; border: 0.3mm solid var(--gold); color: var(--gold); font-size: 7.6pt; }}
  .back h2 {{ font-family: "Fraunces", serif; font-weight: 400; font-size: 13pt; line-height: 1.15; margin-top: 2mm; }}
  .back p {{ font-size: 6.6pt; line-height: 1.45; opacity: 0.85; margin-top: 2.4mm; }}
  .back .url {{ font-size: 5.3pt; opacity: 0.6; margin-top: 2mm; letter-spacing: 0.01em; word-break: break-all; }}
  .back .qr {{ background: var(--paper); border-radius: 2.2mm; padding: 2.6mm; aspect-ratio: 1; }}
  .back .qr svg {{ display: block; width: 100%; height: 100%; }}
  .back .scan {{ text-align: center; font-size: 5.4pt; letter-spacing: 0.16em; text-transform: uppercase; color: var(--gold); margin-top: 1.6mm; font-weight: 600; }}

  /* On screen: show both sides with trim lines */
  @media screen {{
    body {{ padding: 10mm; display: flex; flex-wrap: wrap; gap: 10mm; }}
    .sheet {{ box-shadow: 0 6px 24px rgba(0,0,0,.18); }}
    .sheet::before {{ content: ""; position: absolute; inset: 3mm; outline: 0.2mm dashed rgba(255,0,80,.6); z-index: 5; pointer-events: none; }}
    body.png {{ padding: 0; background: none; }}
    body.png .sheet {{ box-shadow: none; position: absolute; left: -3mm; top: -3mm; display: none; }}
    body.png .sheet::before {{ display: none; }}
    body.png.front-only .front, body.png.back-only .back {{ display: block; }}
  }}
</style>
</head>
<body>
  <section class="sheet front">
    <span class="edge"></span>
    <div class="safe">
      <span class="mono">{ME['initials']}</span>
      <h1>{ME['name']}</h1>
      <div class="role">{ME['role']}</div>
      <div class="rule"></div>
      <ul>{''.join(f"<li>{x}</li>" for x in ME['offer'])}</ul>
      <dl>
        <dt>Tél. &amp; WhatsApp</dt><dd>{ME['phone']}</dd>
        <dt>E-mail</dt><dd>{ME['email']}</dd>
        <dt>Zone</dt><dd>{ME['place']}</dd>
      </dl>
    </div>
  </section>

  <section class="sheet back">
    <div class="safe">
      <div>
        <div class="mono">{ME['initials']}</div>
        <h2>Votre cabinet,<br>en ligne.</h2>
        <p>Scannez le code pour visiter 10 sites de démonstration, toutes spécialités.</p>
        <div class="url">{ME['url_short']}</div>
      </div>
      <div>
        <div class="qr">{qr_svg}</div>
        <div class="scan">Voir les démos</div>
      </div>
    </div>
  </section>
<script>
  // ?png=front|back : one side at trim size, for the PNG export
  const side = new URLSearchParams(location.search).get("png");
  if (side) document.body.classList.add("png", side + "-only");
</script>
</body>
</html>
"""
(OUT / "carte.html").write_text(html, encoding="utf-8")
print("QR version", qr.version, "error", qr.error, "->", OUT / "carte.html")
