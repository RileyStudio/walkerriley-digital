# Career Page Integration — Change Log

Integration of the Joseph Riley career page into the Walker & Riley Console.
Base project: `01_Walker_Riley_Current_Source/walker-riley-console_9` (treated as source of truth).

---

## Live routes

| Route | Serves |
|---|---|
| `/` | Console homepage (Innovation Lab) — unchanged |
| `/career` | Career page |
| `/professional-profile` | Career page (alias) |
| `/joseph-riley` | Career page (alias) |
| `/packless` | Packless case study — unchanged |
| `/portfolio/` | Portfolio landing → `landing.html` |
| `/portfolio/portfolio.html` | Interactive 18-page portfolio |
| `/portfolio/Joseph_Riley_Portfolio_of_Work.pdf` | Print-ready PDF |

Route matching is case-insensitive and tolerates trailing slashes.

---

## Files added

**New source**
- `src/components/CareerPage.tsx` — the career page component
- `src/career.css` — career page styles, built on the existing tokens in `src/index.css`

**Career assets** (`public/career/`)
- `intro.mp4`, `poster.jpg`, `Joseph_Riley_Resume.pdf`, `Six_Sigma_White_Belt.pdf`, `Joseph_Riley_Portfolio_of_Work.pdf`

**Portfolio** (`public/portfolio/`)
- `index.html`, `landing.html`, `portfolio.html`, `README.md`, `Joseph_Riley_Portfolio_of_Work.pdf`
- `portrait.png`, `qr-wr.png`, `marks/` (7 product marks)

## Files modified

- `src/App.tsx` — added the three career routes to the existing pathname router
- `src/components/SystemBar.tsx` — added two nav items: **Meet Joseph** (`/career`) and **Portfolio** (`/portfolio/`)

## Files removed

None. No existing page, component, style, form, function, or config was deleted or renamed.

---

## Two repairs made to the supplied portfolio package

The portfolio HTML shipped with absolute local paths that would have 404'd once deployed:

1. **Fonts** — 10 `@font-face` rules pointed at `file:///home/claude/portfolio/fonts/...`. Replaced with the same Google Fonts families the console already loads (Space Grotesk, Source Serif 4, IBM Plex Mono). The internal family aliases `SG` / `SS` / `PM` were renamed to the real family names.
2. **Images** — 12 `<img src>` attributes pointed at `file:///home/claude/portfolio/...` for 9 images that were not in the package. All 9 were recovered from the embedded objects inside `Joseph_Riley_Portfolio_of_Work.pdf`, matched to their filenames by aspect ratio (and, for the two square images, by decoding the QR to tell the QR apart from the portrait). They now live in `public/portfolio/` and load from relative paths.

Result: `portfolio.html` renders 12 of 12 images with zero broken references and no remaining `file:///` paths.

---

## Routing decision

React Router is **not** a dependency of this project, and the project already used a lightweight `window.location.pathname` check in `App.tsx` for `/packless`. The career routes extend that same pattern, so no dependency was added.

The Netlify SPA rules in `netlify.toml` and `public/_redirects` are unchanged. Because the `/*` rewrite is not forced, real files under `public/` (the portfolio and the career assets) are still served directly, while the three career routes fall through to `index.html` and are resolved client-side.

---

## Design notes

- The page uses the console's own primitives — `ModuleBar`, `.btn`, `.eyebrow`, `.mono`, `.status-light` — and the tokens in `src/index.css`. No new palette, no new type stack.
- Content is laid out as eight numbered modules (01 PROFILE through 08 CONTACT) so the route reads as part of the same machine.
- **One nav bar per route.** The console `SystemBar` stays on `/`; the career page renders its own single header, following the `PacklessCaseStudy` pattern.
- **Video:** 638px on desktop and tablet (inside the 560–680px brief), fluid below that — 348px at 390px viewport. `controls` on, `autoplay` off, `preload="metadata"`, `playsInline`, and the supplied poster.

---

## Verification performed

- `npm install` — clean
- `npm run build` — passes, no TypeScript errors (39 modules, ~171ms)
- `npm run lint` — 0 errors, 1 warning, pre-existing in `netlify/functions/snapquote-demo.ts` and untouched by this work
- All 8 routes served through a Netlify-equivalent SPA-fallback server: every one returns 200 and renders the right component
- Every internal link returns 200: resume, Six Sigma certificate, portfolio PDF, portfolio landing, home
- No horizontal overflow at 1440 / 1024 / 768 / 600 / 390 / 320px
- Zero JavaScript console errors on `/`, `/career`, `/packless`
- Homepage integrity confirmed after integration: 9 sections, 9 module bars, boot sequence, and the 9-field direction intake form all present

---

## One content flag

The instructions specify **"Bachelor of Science in Marketing — Full Sail University"** and the supplied standalone career page says the same, so that is what the page displays. The portfolio package and the resume in `public/career/` both say **"B.S. Digital Marketing."** Nothing was invented either way — but the two wordings disagree, and it is worth settling on one before sharing the link.
