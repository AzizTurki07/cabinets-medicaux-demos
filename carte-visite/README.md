# Carte de visite

| File | Use |
|---|---|
| `carte-visite-impression.pdf` | **For the printer.** 2 pages (front, back), 91 × 61 mm = 85 × 55 mm card + 3 mm bleed on each side. |
| `carte-front.png`, `carte-back.png` | Front and back at final size (≈ 575 dpi), to share on WhatsApp or social media. |
| `qr-demos.png`, `qr-demos.svg` | The QR code on its own (links to the demos page). |
| `carte.html` | Source. Open it in a browser to see both sides with the cut lines (pink dashes). |

**What to tell the printer:** "Carte 85 × 55 mm, recto-verso, PDF avec 3 mm de fond perdu. Papier mat 350 g." A soft-touch matte finish suits the dark green well.

**Making changes** (name, number, text): edit `ME` at the top of `tools/build-card.py`, then run:

```powershell
python tools/build-card.py
```

Then start the local preview (`python -m http.server 8737`) and export again with Chrome:

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf="$PWD\carte-visite\carte-visite-impression.pdf" http://localhost:8737/carte-visite/carte.html
```
