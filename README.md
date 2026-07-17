# SAMVIDA — Digital Booklet Brochure

> **Two versions live in this repo.**
> **v1 (this root)** — the original booklet, published at
> <https://ganeshphutane-g.github.io/samvida-brochure/>
> **v2 (`/v2/` folder)** — the redesigned A4 page-flip booklet with photo-rich pages,
> published at <https://ganeshphutane-g.github.io/samvida-brochure/v2/>
> See [`v2/README.md`](v2/README.md) for the v2 documentation. The rest of this file
> describes v1.

An interactive, page‑turning digital brochure for **Samvida — Art Meets Engineering**
(architecture · interior design · structural design). Built as a self‑contained
web "flip‑book" that reads like a real booklet: drag a page corner, use the arrows,
or the ← → keys to turn pages.

---

## How to open it

**Option A — double‑click (offline):**
Open `index.html` in any modern browser (Chrome, Edge, Safari, Firefox). Everything
is bundled locally, so it works without an internet connection.

**Option B — run a tiny local server (most reliable):**
```bash
cd Samvida_Digital_Brochure
python3 -m http.server 8000
# then open http://localhost:8000 in your browser
```

**Option C — put it online:** upload the whole `Samvida_Digital_Brochure` folder to any
static host (Netlify, Vercel, GitHub Pages, or a normal web server) and share the link.

> Tip: click the ⛶ icon (top‑right) for full‑screen presentation mode.

---

## What's inside (16 pages)

1. Cover — SAMVIDA · Art Meets Engineering
2. About Samvida — "Where creativity takes structure."
3. Philosophy — "Art Meets Engineering" + how we design
4. Services (intro)
5. Services grid — all 8 services
6. Residential — hero
7. Residential — focus areas + gallery
8. Commercial — hero
9. Commercial — focus areas + gallery
10. Our Process — the 6 steps
11. Team & Collaborations — the 8‑person team + partners
12. Why Samvida — 6 reasons + client‑education angle
13. In Our Words — pull‑quotes
14. Closing & CTA — "Let us shape the space you have imagined."
15. Contact — phone, email, website, studio address
16. Back cover

Every piece of copy from the approved content document is included. Internal notes
in that document (designer instructions, the pre‑print approval note, and the
WhatsApp/email message draft) were intentionally left out of the printed brochure.

---

## Folder structure

```
Samvida_Digital_Brochure/
├── index.html              ← the brochure (open this)
├── README.md
└── assets/
    ├── fonts.css           ← Cormorant Garamond + Jost, embedded (works offline)
    ├── js/
    │   ├── page-flip.js     ← page‑turn engine (StPageFlip, MIT)
    │   └── page-flip.css
    ├── logo/                ← logo variants generated from NewLogo.ai
    │   ├── samvida-logo-dark.png / samvida-logo-light.png   (full lockup)
    │   └── samvida-mark-dark.png / samvida-mark-light.png   (monogram only)
    └── images/              ← 22 curated, licence‑free photos (Freepik)
```

---

## Design system

- **Colours:** white · warm grey · copper‑gold `#B88746`, with an ink charcoal‑teal
  `#1F2A2E` for dark pages (taken from the brand).
- **Type:** *Cormorant Garamond* (the "art" — elegant serif headlines) paired with
  *Jost* (the "engineering" — geometric sans that echoes the SAMVIDA wordmark).
- Fonts are embedded as base64 in `assets/fonts.css`, so the brochure looks correct
  even with no internet.

---

## Customising it

- **Swap a photo:** drop a replacement into `assets/images/` using the **same file name**
  (e.g. real project photos over the stock `res-living.jpg`, `com-office.jpg`, etc.).
- **Edit text:** all copy lives directly in `index.html` — search for the words you want
  to change.
- **Two spare photos** are included but not placed in the layout, ready to use if you
  want them: `detail-brass.jpg` (copper tap detail) and `lighting-mood.jpg`
  (warm evening interior).
- **Instagram:** the contact page shows "Instagram coming soon" — update it once the
  handle is confirmed.

## Before printing / publishing

Per the content document's note, please confirm final **team designations, name
spellings, collaborator status and permissions** (ESD Architects, Wright Inspires,
TMR Designs) before wide distribution.
