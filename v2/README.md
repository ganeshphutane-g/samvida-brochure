# SAMVIDA — Digital Booklet Brochure

An interactive, page-turning digital brochure for **Samvida — Art Meets Engineering**
(architecture · interiors · engineering). The booklet is a true A4 flip-book:
twenty-eight portrait pages on fourteen leaves that turn in 3D, shown as a
two-page spread on desktop and a single centred page on phones and portrait
tablets. No frameworks, no build step — one HTML file, one stylesheet, one script.

---

## How to open it

**Option A — double-click (offline):**
Open `index.html` in any modern browser (Chrome, Edge, Safari, Firefox). Fonts and
images are local, so it works without an internet connection.

**Option B — run a tiny local server (most reliable):**
```bash
cd Samvida_Digital_Brochure
python3 -m http.server 8000
# then open http://localhost:8000 in your browser
```

**Option C — put it online:** upload the whole folder to any static host
(GitHub Pages, Netlify, Vercel or a normal web server) and share the link.
All asset paths are relative, so it works from the repository root on GitHub Pages.

> Tip: click **Full screen** (top-right) for presentation mode.

---

## Reading controls

- **Click / tap** the right page to turn forward, the left page to turn back
- **Swipe** left / right on touch screens
- **← → keys**, PageUp / PageDown, Home / End
- **Chapter links** in the header and the contents page jump straight to a section
  (intermediate leaves ripple past)
- **Double-tap or double-click** zooms into the page; drag to pan, Escape or another
  double-tap zooms out
- Every page has a shareable address: `…/index.html#p17` opens page 17
- The whole booklet also prints as a proper A4 document (one page per sheet)

---

## What's inside (28 pages)

Cover · contents · origin story · the Samvida difference · team roster and
profiles (Deepika, Nithin, Nishchay, Vikram, Darshan, Chaitra, Manasa) ·
four services (architecture & interiors, structural & constructability,
commercial spaces, project coordination) · six-step process · why Samvida ·
project archive with real-photo galleries for Magnus Residence (Vijayanagar),
Nanda GL Residence (Mallathalli), Brinda Kishore Residence (Basaveshwara Nagar)
and Mahesh Residence (Sunkadakatte) · elevation picks · collaborations ·
contact · back cover.

Apartments and plotted-layout development are not presented as services.
The contact email is `team.samvida@gmail.com`.

---

## Folder structure

```
Samvida_Digital_Brochure/
├── index.html              ← the booklet (open this)
├── README.md
├── DESIGN.md               ← design-system rules for this brochure
├── PRODUCT.md              ← audience, purpose and guardrails
└── assets/
    ├── fonts.css           ← Jost (+ Cormorant Garamond), embedded — works offline
    ├── flipbook.css        ← page design system + 3D page-turn mechanics
    ├── flipbook.js         ← flip engine: spreads, scaling, zoom, swipe, keys, #p links
    ├── logo/               ← Samvida logo lockups and monograms (light / dark)
    └── images/
        ├── projects/       ← real project photography (magnus / nanda / brinda / mahesh)
        └── texture/        ← abstract brand textures for the story/section pages
                              (plaster, timber, patinated metal, engineering drawing)
```

The cover shows a real project (Brinda Kishore Residence) with a credit line. Everything
outside the labelled project galleries is abstract material texture, tone-mapped into the
brand palette and masked into each page — it never implies a building is Samvida's work.
The `texture/` images are Freepik free-license stock; confirm attribution terms before print.

---

## How the booklet works (for maintainers)

- Pages are authored on a fixed **A4 canvas (794 × 1123 px)** inside
  fourteen `.sheet` elements — each sheet has a `.face.front` (right-hand page)
  and a `.face.back` (left-hand page).
- The whole book is scaled to the viewport with one CSS transform, so page
  layouts never reflow — the same page composition holds on every screen.
- Landscape viewports get the two-page spread; portrait viewports get a single
  centred page that pans across the spine and flips at spread boundaries.
- Motion respects `prefers-reduced-motion`; hidden pages are made `inert` so
  keyboard and screen-reader users only meet the visible spread.

## Customising it

- **Swap a photo:** replace the file in `assets/images/projects/` keeping the same
  filename, or update the `src` in `index.html`.
- **Edit text:** all copy lives in `index.html` — each page is one `<section>` with
  a page-number folio; search for the words you want to change.
- **Add a leaf:** append a `.sheet` with two `.face` sections before the closing
  book div — the engine counts sheets automatically (keep folio numbers in step).

## Before printing / publishing

Confirm final **team designations, name spellings, collaborator status and
permissions**, the studio address, project credits, and the scope of
turnkey / construction / PMC services.
