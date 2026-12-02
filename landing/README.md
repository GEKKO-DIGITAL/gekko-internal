# QbitKernels — landing page

Public-facing company website for QbitKernels. Next.js (App Router, JavaScript), plain CSS, Phosphor icons.

Full project document: [`docs/PROJECT.md`](docs/PROJECT.md) (structure, history of changes, how it works, follow-ups).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
```

## Where things are

| What                                                      | Where                                                                             |
| --------------------------------------------------------- | --------------------------------------------------------------------------------- |
| All copy (headline, sections, demo data, email, location) | `content/site.js`                                                                 |
| Colors, spacing, both themes                              | `app/globals.css` (tokens at the top), `app/brand.css` (accents)                  |
| Page order                                                | `app/page.js`                                                                     |
| Sections                                                  | `components/` (`Hero`, `TheShift`, `Services`, `Process`, `Why`, `Cta`, `Footer`) |
| Navbar                                                    | `components/Navbar.js`                                                            |
| Logo and intro                                            | `components/Logo.js`, `components/LogoMark.js`, `components/Intro.js`             |
| Icons                                                     | `components/hero/icons.js`                                                        |
| Large-screen, touch and phone refinements                 | `app/responsive.css`                                                              |

## Theming

Dark is the default. The toggle in the navbar switches to light and remembers the choice in `localStorage` under `qk-theme`. A tiny inline script in `app/layout.js` applies the saved theme before first paint, so there is no flash.

To change the brand colour, edit `--brand` / `--brand-2` and the related tokens in `app/brand.css`.

## Before launch

- Add an Open Graph image.
- Add real case studies and testimonials when you have them (deliberately left out for now).
- Test on real phones and tablets.
