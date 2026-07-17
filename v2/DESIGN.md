# Samvida Digital Booklet Design System

## Art Direction: Brand Gallery

The Samvida logo is the sole visual authority. The booklet should feel like a clean architectural gallery catalogue that a prospective client can read on a phone, share as a link and present full-screen in a meeting.

Three physical-object words guide the work: precise, mineral, composed.

## Logo Palette Only

- Charcoal: `oklch(29% 0.004 90)`
- Deep charcoal: `oklch(17% 0.004 90)`
- Brand gold: `oklch(61% 0.085 74)`
- Light gold: `oklch(76% 0.075 78)`
- Ivory: `oklch(96% 0.012 84)`

No red, orange, blue, green or unrelated accent colour may appear. Photography retains its natural colour; interface surfaces, type, rules and generated brand artwork use only the logo palette.

## Typography

Use Jost throughout because its open geometric forms and wide tracking are close to the Samvida wordmark.

- Display: Jost 500 or 600, tracked slightly tighter at large sizes
- Body: Jost 400 or 500
- Labels: Jost 500 with generous letter spacing
- Body size: at least 16px on desktop and mobile
- Body line-height: 1.55 to 1.7
- Maximum paragraph width: 65ch

Avoid condensed display faces, serifs, italics and all-caps body copy.

## Layout

The booklet is a physical object: twenty-eight portrait A4 pages on fourteen leaves that turn in 3D above a charcoal desk. Every page is composed on a fixed 794 × 1123 canvas and the whole book scales to the viewport, so compositions never reflow. Landscape viewports show the open two-page spread with mirrored running heads and folios; portrait viewports show one centred page that pans across the spine and flips at spread boundaries.

Every page has a clear running head, page number and one dominant idea. Use square edges, generous margins and thin gold rules. Do not use rounded card grids, coloured side stripes or decorative frames around every page — the cover and back cover alone carry a gold frame, as cover stock.

## Page Rhythm

- Cover: official logo, one real project hero and the tagline Art Meets Engineering
- Story: concise origin and difference pages
- Team: ordered roster followed by readable profiles
- Services: overview plus four clearly separated service pages
- Process: six steps across two pages
- Why Samvida: three evidence-led reasons
- Work: a project index followed by large, labelled galleries for Magnus, Nanda and Brinda Kishore
- Collaborations: names and verified links only
- Contact: email, phone and Bengaluru location
- Back: logo, tagline and email

## Imagery Rules

Real Samvida project photographs carry every portfolio gallery. Each gallery must state the project name and location so viewers understand the images are project work.

Generated, stock or texture imagery is restricted to non-project brand texture or abstract divider artwork. It must never depict or imply a built Samvida project.

Commercial service pages must not use residential work as proof of a café, restaurant, office, boutique or commercial complex.

### Photography system

The cover carries one real project hero (currently Brinda Kishore Residence) with an honest credit line. Story, team, service and process pages are enriched with abstract material texture only — plaster light-studies, timber, patinated metal, brass, an engineering drawing — held in `assets/images/texture/` and treated so they read as brand material, never as project work:

- Tone maps (`.tone-warm`, `.tone-soft`, `.tone-charcoal`, `.tone-mineral`) fold every photo into the charcoal / gold / ivory palette.
- Image rails (`.page-rail`) bond a column of photography to the outer edge of a page and dissolve it toward the text with a gradient mask; verso pages carry the rail left, recto pages right, so each spread is framed outward.
- Faint full-bleed textures (`.texture-bleed`) sit behind grid-heavy pages that need full width.
- Real project photos outside the labelled galleries always show a `Real project · …` credit.

The downloaded textures are Freepik free-license stock pulled under the studio's premium account; confirm licensing/attribution terms before commercial print.

## Interaction and Accessibility

- Pages turn by clicking a page, swiping, arrow keys, on-screen controls and chapter links; long jumps ripple through the intermediate leaves
- Double-tap or double-click zooms into a page for close reading; drag pans, Escape exits
- Every page is addressable as `#p<number>` for sharing
- Mobile shows one full page at a time without horizontal overflow
- Text remains selectable and is never baked into imagery
- All project photographs have meaningful alt text
- Hidden pages are `inert` so focus and screen readers stay on the visible spread
- Controls have visible focus states
- Motion respects `prefers-reduced-motion`
- Printing produces a true A4 document, one page per sheet

## Hosting

The brochure is a static site with relative asset paths and no build step. It must work from the repository root on GitHub Pages.
