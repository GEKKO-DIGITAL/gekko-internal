# QbitKernels landing page — project document

What the site is, how it is built, what we changed along the way, and how to work on it.

> **Where it lives:** in the `gekko-internal` repository the site is the `landing/` folder. It is deliberately outside the pnpm workspace globs (`apps/*`, `packages/*`), so it has its own `package.json` and `package-lock.json` (npm), is not part of `turbo` tasks, and does not touch `pnpm-lock.yaml`. Run every command in this document from inside `landing/`.

## 1. What this is

The public website for **QbitKernels**, a founder-led software firm that turns manual, analog workflows (paper, spreadsheets, chat threads) into automated software across web, mobile, AI, cloud and connected devices.

- **Stack:** Next.js 16 (App Router), React 19, JavaScript only, plain CSS. No UI framework.
- **Icons:** Phosphor (duotone) via `@phosphor-icons/react`; technology logos come from `simple-icons` (generated into `content/tech-icons.js`).
- **Fonts (next/font/google):** Manrope (body), Space Grotesk (headlines and brand), Instrument Serif (italic accents), Geist Mono (labels and code).
- **Theme:** Light Steel with black/white anchors. Dark by default, light toggle remembered in `localStorage` (`qk-theme`). Teal (`--brand`) and amber (`--brand-2`) are the accent colours.
- **Demo company:** every demo uses the fictional "Brightline Supply". No fake clients, testimonials or numbers about real customers.

## 2. Page structure

| Order | Section                    | File                                                   | Notes                                                                     |
| ----- | -------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------- |
| 0     | Welcome intro              | `components/Intro.js`                                  | Q logo build-up, then flies into the navbar. Plays on every load.         |
| 1     | Navbar                     | `components/Navbar.js`                                 | Floating glass capsule, section highlight, scroll progress, phone drawer. |
| 2     | Hero                       | `components/Hero.js`, `components/hero/*`              | Headline, subtitle, Browser / Desktop / Mobile device showcase.           |
| 3     | The Shift (01)             | `components/TheShift.js`, `components/shift/*`         | Scroll story: analog bottleneck vs automated system, 4 steps.             |
| 4     | Capabilities (02)          | `components/Services.js`, `components/capabilities/*`  | Six capability tabs with live mini-demos and a technology spectrum.       |
| 5     | How We Work (03)           | `components/Process.js`, `components/process/*`        | Four-phase journey with Gantt, blueprint and rollout demos.               |
| 6     | Engineering Standards (04) | `components/Why.js`, `components/standards/*`          | Principles plus four commitment demos.                                    |
| 7     | Contact (05)               | `components/Cta.js`, `components/cta/useTypewriter.js` | Brief builder, live email composer, "what happens next".                  |
| 8     | Footer                     | `components/Footer.js`                                 | Brand, links, contact, theme toggle, wordmark.                            |

All copy lives in `content/site.js` (headline, subtitle, section text, demo data, email, location).

## 3. Repository layout

```
app/
  layout.js            fonts, theme/intro head script, viewport, CSS imports
  page.js              page order
  globals.css          tokens, layout, buttons, navbar, hero
  brand.css            logo, intro, typography system, colour accents
  scene-colour.css     brand colours inside the demo scenes
  hero-showcase.css    hero device showcase
  shift-story.css      The Shift
  capabilities.css     Capabilities
  process.css          How We Work
  standards.css        Engineering Standards
  contact.css          Contact + footer
  responsive.css       large screens, touch, notches, short viewports
  icon.svg             favicon (Q mark)
components/            section components, scenes and hooks (see table above)
content/
  site.js              all copy and demo data
  tech-icons.js        generated SVG paths for technology logos
scripts/
  gen-tech-icons.mjs   regenerates content/tech-icons.js from simple-icons
docs/PROJECT.md        this document
```

Shared pieces: `components/shared/useAutoplay.js` (tab auto-advance), `components/shared/Accent.js` (`*text*` in titles becomes a teal serif italic), `components/hero/icons.js` (the single `Icon` component used everywhere).

## 4. What we built and changed (history)

### Foundation

- Landing page scaffold with the six sections, dark/light theme, and shared tokens.
- Interactive demos for every section (scroll story, capability explorer, process journey, standards explorer, hero device showcase), all with pause controls, hover pause, and reduced-motion support.
- Contact brief builder with a live email composer, typewriter effect and a copy button.

### Brand and intro

- New **Q-shaped icon logo** (ring of dots, teal core, amber tail) with a `QbitKernels` lockup ("Qbit" bold, "Kernels" regular).
- **Welcome intro** on every refresh: the logo builds, shows the tagline, then flies into the navbar position. Skip button, Escape/Enter, a 9 s failsafe, and reduced-motion bypass.
- The navbar logo replays its mark animation every 9 s and on hover.
- Favicon from the logo mark.

### Hero and copy

- New headline: "Stop doing it by hand. Let **QbitKernels** automate it." with the company name as a floating chip.
- New subtitle based on how comparable software firms describe their work.
- Removed all "Illustrative / fictional company" captions and notes from the page.

### Look and feel

- **Typography system:** four fonts with clear roles (see section 1).
- **Colour pass:** teal and amber accents across eyebrows, tabs, progress fills, step dots, live badges, chips, borders, glows and inside every demo scene.
- **Layout width:** content widened (container 1360 px, slight zoom at 1500 px and up) so the side gutters are smaller.
- **Icons:** replaced the hand-drawn line icons with Phosphor duotone. The `Icon` API (`name`, `size`, `strokeWidth`) did not change, so call sites were untouched.

### Timing

- Shortened every repeating or auto-advancing animation, proportionally per place, **except** the first logo intro:
  hero preview 6.5 s to 4 s, capabilities 9 s to 5.5 s, how we work 10 s to 6 s, standards 9 s to 5.5 s, "copied" toast 2.4 s to 1.8 s. Demo-internal animations were scaled to match so scenes finish inside their slot.

### Contact details

- Single email source: `site.email` is `qbitkernels@gmail.com`. Footer links and the "Send workflow brief" mailto all read it.

### Navbar redesign

- Floating glass capsule that firms up on scroll.
- Numbered links (01 to 04) with a sliding highlight that follows hover and the current section.
- Thin teal-to-amber scroll-progress line.
- Rounded CTA with an arrow badge, round theme toggle.
- Phone/tablet drawer (at 860 px and below) with large numbered links, CTA, email, staggered entrance, Escape to close.

### Responsive pass

- Verified no horizontal overflow from 320 px to 3200 px.
- Hero Browser/Desktop previews now fit the whole window on phones instead of cropping.
- Layout scales up on very large monitors (1900, 2300, 3000 px) and the navbar scales with it; the intro handoff was re-checked.
- Touch devices get 40 to 44 px tap targets.
- Contact card padding reduced on phones.
- Landscape/short viewports: the pinned story stage and navbar stop sticking.
- Notch support: `viewport-fit=cover` plus safe-area insets, theme-color for light and dark.

## 5. How things work (key mechanisms)

- **Theme and intro head script** (`app/layout.js`): runs before paint, sets `html[data-theme]` and `html[data-intro="play"|"done"]`. While the intro plays, scroll is locked and the navbar logo is hidden; the intro measures `.nav .logo` and flies to it (FLIP).
- **Content zoom:** `:root { --z }` rises with screen width; `main` and `footer` use `zoom: var(--z)`. The navbar uses `transform: scale(var(--z))` instead, because `zoom` made element rectangles disagree with what is drawn and broke the intro handoff.
- **Scene stages:** demos are authored on a fixed canvas (for example 560 x 440) and scaled to the available width through a `--sc` variable measured by a `ResizeObserver`. The hero uses `--s-wide` / `--s-phone`.
- **Auto-advance:** each explorer renders a progress bar whose CSS animation length is `--dwell`; when it ends, the component advances. Dwell constants are `DWELL_SECONDS` in the three explorers and `--dwell` in `app/hero-showcase.css`. Choosing a tab stops auto-play; leaving the section resumes it.
- **Scene animations:** `.sx[data-on="true"]` and similar selectors start each scene's choreography only when it becomes active.
- **Accessibility:** pause controls (WCAG 2.2.2), hover and keyboard-focus pause, `prefers-reduced-motion` support, `aria-current` on the active nav link, labelled tablists and panels.

## 6. Running and changing it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the build
```

Common edits:

| I want to change                     | Edit                                                                     |
| ------------------------------------ | ------------------------------------------------------------------------ |
| Any text, email, location, demo data | `content/site.js`                                                        |
| Brand colours, both themes           | token blocks in `app/globals.css`, accents in `app/brand.css`            |
| How long a section stays on screen   | `DWELL_SECONDS` in the explorer, or `--dwell` in `app/hero-showcase.css` |
| Intro timing                         | `HOLD_MS`, `FLY_MS` in `components/Intro.js`                             |
| Icons                                | `components/hero/icons.js` (name to Phosphor glyph map)                  |
| Technology logos                     | list in `scripts/gen-tech-icons.mjs`, then run it                        |
| Navbar breakpoint                    | `@media (max-width: 860px)` in `app/globals.css`                         |

## 7. Known gaps and follow-ups

- No Open Graph image yet.
- A few checkmarks inside the Standards demos are still white rather than teal.
- Hero Browser/Desktop previews are small on phones (whole window, thumbnail scale); consider a phone-first alternative.
- Real case studies and testimonials are intentionally absent until they exist.
- Tested in emulated sizes only; do a pass on real phones and tablets before launch.
