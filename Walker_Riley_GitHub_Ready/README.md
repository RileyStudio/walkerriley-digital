# Walker & Riley , Console

The whole homepage is framed as one operating panel: a sticky system bar
at the top, then seven numbered modules stacked underneath. Built with
Vite + React + TypeScript, deployed as a Netlify site (static frontend +
one serverless function + Netlify Forms).

## Run it locally

```bash
npm install
npm run dev
```

The SnapQuote demo and Direction Intake form both depend on Netlify
infrastructure (the function and form-handling endpoint) that only exists
on an actual Netlify deploy or under the Netlify CLI , `npm run dev` alone
runs the frontend only. To exercise the function locally:

```bash
npm install -g netlify-cli   # one-time
netlify dev
```

`netlify dev` proxies `/.netlify/functions/*` to your local function code
and reads `.env`/`netlify.toml` env vars, so the real AI path and the
local fallback can both be tested before deploying.

## Build for production

```bash
npm run build
```

Output lands in `dist/` , deploy via Netlify (the `netlify.toml` in this
repo already points it at the right build command, publish dir, and
functions dir). Note that `npm run build` only type-checks and bundles
the `src/` frontend , it does **not** type-check `netlify/functions/`,
since that's a separate build target that Netlify compiles itself at
deploy time via esbuild.

## Required setup before this is fully live

**1. OpenAI API key** , Netlify dashboard → Site settings → Environment
variables → add `OPENAI_API_KEY=your_key_here` → redeploy. This must be
set server-side only. Never create a `VITE_OPENAI_API_KEY` , anything
prefixed `VITE_` gets bundled into the frontend and would expose the key
to every visitor. If this variable is missing or the API call fails for
any reason, the SnapQuote demo transparently falls back to the local
deterministic engine , nothing breaks, it just stops being AI-backed
until the key is set.

**2. Netlify Forms email notifications** , after the first deploy:
1. Open the site in the Netlify dashboard
2. Go to **Forms** and confirm `direction-intake` appears in the list
   (it's detected from the hidden form in `index.html` at build time ,
   if it's missing, redeploy after confirming that hidden form is still
   in the built `dist/index.html`)
3. Go to **Site configuration → Forms → Notifications** (older dashboards:
   **Configuration → Notifications → Form submission notifications**)
4. Add an email notification recipient
5. Submit the real form on the live site once to confirm the email
   actually arrives

## What's real vs. mocked

- **SnapQuote AI is real**, backed by OpenAI through
  `netlify/functions/snapquote-demo.ts` , the frontend never holds or
  sends the API key, it only ever calls
  `/.netlify/functions/snapquote-demo`. If that call fails, times out, or
  the model returns something that doesn't match the expected shape, the
  frontend silently switches to `src/lib/snapQuoteFallback.ts` , a fully
  deterministic local engine (keyword + measurement matching, no
  `Math.random`) that produces the same JSON shape so the result panel
  doesn't need to know which one actually ran.
- **Direction Intake is real**, submitted via Netlify Forms , see setup
  step 2 above for getting notification emails working after deploy.
- The ledger feed's *timestamps* are still generated client-side relative
  to "now" at page load, not pulled from a real deploy log , that part's
  still cosmetic.
- "Email Walker & Riley" buttons point to `mailto:hello@walkerriley.digital`
  , replace with your real inbox if that's not it.

## Structure

```
netlify/
  functions/
    snapquote-demo.ts          server-side OpenAI call , never touched by
                                  the frontend directly, reads
                                  process.env.OPENAI_API_KEY
netlify.toml                    build command, publish dir, functions dir
index.html                       includes the hidden static replica of the
                                  direction-intake form Netlify Forms needs
                                  to detect at build time
src/
  components/
    ConsoleShell.tsx        owns boot state, the module cascade, skip/replay
    BootScreen.tsx           the full-viewport boot screen itself
    TypewriterLine.tsx      self-driving typed-text line, used by BootScreen,
                              the hero, the final CTA, and direction intake
    SystemBar.tsx            sticky top nav: brand, status chips, section tabs,
                              "Replay boot" control
    ModuleBar.tsx             status bar shared by every module , can render
                              statically (hero) or as a live typing gate
                              (everything else, driven by ConsoleShell)
    ConsoleHero.tsx            01 , Command center (types its own headline
                              and supporting line, independent of the cascade)
    SnapQuoteDemo.tsx         02 , Live SnapQuote demo (real AI call +
                              local fallback, result panel)
    SystemStatus.tsx          03 , System status (4 cards, land one by one)
    LedgerFeed.tsx             04 , Trust ledger (its own log only starts
                              once this module's gate confirms)
    ProductGrid.tsx            05 , Systems we build (6 cards, staggered)
    OpenSystems.tsx             06 , Open the full systems (real launch
                              buttons to SnapQuote AI and IronBook)
    DirectionIntake.tsx       07 , Direction intake (real Netlify Forms
                              submission, types its own headline once active)
    FinalCTA.tsx                08 , Final console CTA (types headline, then
                              sub-line, then reveals logo/buttons)
  lib/
    ledgerEvents.ts              shared LedgerEvent type + addLedgerEvent
                                signature + default boot entries , the
                                single source of truth the ledger renders
    snapQuoteTypes.ts            shared SnapQuoteResult shape + validator ,
                                used by both the AI path and the fallback
    snapQuoteFallback.ts        deterministic local engine: category +
                                measurement + scope-word matching, no
                                Math.random, same input always same output
    typewriter.ts                sleep/typeText/prefersReducedMotion helpers
    revealSequence.ts           shared Stage/ModuleId types + the master
                                cascade script (one loading line + ready
                                status per module, in page order)
  App.tsx                       mounts ConsoleShell
  App.css                        component styles
  index.css                      design tokens + page-wide grid texture
```

## SnapQuote demo behavior

Clicking "Generate Estimate" kicks off the real request to the function
immediately, while a cosmetic typing sequence plays in parallel
(`receiving job description...` through `generating planning range...`).
Those lines aren't gated on the network call , they just type at a fixed,
fast pace. Once they finish, the UI actually waits on the real response
(a blinking cursor sits there if the network is slower than the typing
was); then:

- **Success** → types `output ready`, then types the result rows in
  (project type, scope, assumptions found, materials, labor range,
  planning range, confidence, what would sharpen this, next step,
  disclaimer) , same rendering code regardless of whether the data came
  from OpenAI or the fallback engine.
- **Failure** (network error, timeout, non-200, or a malformed response)
  → types `AI channel unavailable`, then `running local SnapQuote
  fallback engine`, then `output ready`, then renders the locally
  computed result. The visitor sees a brief, honest acknowledgment that
  something didn't reach the AI , not a silent swap, not an error toast.

## Direction Intake behavior

Submitting calls `fetch("/", …)` with URL-encoded form data (never JSON
, that's what Netlify Forms expects) and reacts with a typed console
output instead of a browser alert: `direction brief received` →
`Walker & Riley will review your goal` → `next step pending` on success,
or `transmission failed` → `fallback contact available` plus a "Email
Walker & Riley" mailto button (pre-filled subject and a body template) on
failure.

## The ledger is real app state, not decoration

`ConsoleShell` owns `ledgerEvents` , it's the lowest common ancestor of
`SnapQuoteDemo`, `DirectionIntake`, `OpenSystems`, and `LedgerFeed`, so
that's where the single array lives. Nothing downstream keeps its own
copy. `addLedgerEvent(message, type)` gets passed down as a prop and
called directly from real app logic:

- SnapQuote: request received → scope analysis started → AI channel
  completed *or* AI unavailable + fallback completed → planning range
  generated (and a transmission-failed event in the unlikely case the
  whole thing throws, not just the AI call)
- Direction Intake: transmission started → received + notification
  queued + review pending on success, or transmission failed
- Open the full systems: an event on every external launch click

`LedgerFeed` renders entirely from the `events` prop , it has no internal
array of its own anymore. The only thing it manages locally is *which*
event ids it's already played the entrance animation for, which is what
lets the first four (the default boot entries) stagger in line by line
while everything that arrives later from a real interaction appears the
moment it lands , no refresh, no replay of the whole list. Newest events
render at the top; the original boot entries fall toward the bottom and
eventually off the 20-event cap as real activity accumulates.

There's a temporary `console.log("[WR LEDGER EVENT]", event)` inside
`addLedgerEvent` for verifying the wiring actually fires , safe to delete
once you've confirmed it in the browser console.

## Open the full systems (module 06)

`OpenSystems.tsx` sits between Systems We Build and Direction Intake ,
two real launch buttons (SnapQuote AI, IronBook), `target="_blank"` +
`rel="noopener noreferrer"`, each logging a ledger event on click. Update
the two URLs in that file once the real subdomains/products are live if
`snapquote-ai.com` / `iron-book.com` aren't the final ones.

## Before this goes to real traffic

- There's no rate limiting on the SnapQuote function yet , see the
  comment in `netlify/functions/snapquote-demo.ts` for the two
  straightforward options (Netlify's built-in rate limiting, or a small
  IP-keyed counter in Netlify Blobs/Upstash/etc).
- The function caps description length at 1,500 characters and strips
  control characters before sending anything upstream, but there's no
  abuse/spam detection beyond that.
- Netlify Forms has its own basic spam filtering (honeypot/Akismet-style)
  available in the dashboard if Direction Intake starts attracting spam.

This is the core idea of the whole build: the boot screen and the page
reveal are not two separate systems handing off to each other , they're
one script.

`ConsoleShell` owns a single typed sequence (`BOOT_SCRIPT`). Most lines
are atmospheric, but specific ones carry an `activates` field , when
"SnapQuote AI: operational" finishes typing, the SnapQuote demo module is
silently set to its ready state right then, while the boot overlay is
still covering the screen. Same for "IronBook: operational" (System
Status , IronBook's status card lives there), "loading trust ledger..."
(Trust Ledger), and "loading direction intake..." (Direction Intake). By
the time "command center ready" finishes and the overlay lifts, four of
the six gated modules are already sitting there fully assembled , the
overlay isn't revealing an empty page, it's revealing one that already
came alive while it was still typing.

Once the overlay is gone, the hero gets its own dedicated, visible typed
moment (headline, then supporting line, then CTAs/chips) , that one stays
separate on purpose, since you explicitly want the visitor watching it
type rather than having it pre-assembled like the others. Once the hero
finishes, a short trailing cascade picks up whatever the boot script
didn't cover (Systems We Build, Final CTA) using the same type-line →
reveal → confirm mechanism; anything already active gets skipped rather
than re-announced.

The whole page , system bar included , sits inside one bounded frame
(`.console-frame-edge`, see App.css) rather than each module having its
own independent boxed styling. On anything narrower than 1400px you
won't notice it; on a wide monitor the console reads as a contained
window with the page's own dark background visible outside its edges.

A module's body is `pointer-events: none` and invisible until its stage
flips to ready, so nothing later in the page is readable or clickable
ahead of the sequence reaching it.

A `wrConsoleBooted` flag goes into `sessionStorage` once everything
settles , reload within the same tab session and the whole page renders
finished, instantly. "Replay boot" in the system bar re-runs the entire
script from the prompt screen. A floating "Show full console" control is
visible any time the sequence is still running, for anyone who'd rather
not watch , it resolves every module to its finished state immediately
and disappears once there's nothing left to skip.

`prefers-reduced-motion: reduce` skips all of it , boot script, hero
typing, the trailing cascade, and the ledger's own internal log reveal ,
straight to the finished page.

One honest limitation: the Trust Ledger and Direction Intake modules get
activated *behind* the boot overlay (per the script above), which means
their own internal animations , the ledger's line-by-line log, Direction
Intake's typed headline , actually run while hidden, so by the time a
visitor scrolls down to them later, those are usually already finished
rather than animating in real time. That's a deliberate tradeoff for
getting the "the boot log already built this" effect without two
competing animation timelines; it'd take a scroll-triggered restart of
those specific sub-animations to have them both happen during boot *and*
play again when scrolled into view, which I didn't build here.

