# LaunchKit Landing

A command-line tool that scaffolds a one-page landing site in React 19. Answer four questions — a project name, one brand colour, a theme and the languages — and get a working site with a full SCSS palette computed from that colour, dark or light styling applied, and only the locales you asked for.

- **npm:** https://www.npmjs.com/package/@greenfield-taster/launchkit-landing
- **Sister package:** [`@greenfield-taster/launchkit-shop`](https://www.npmjs.com/package/@greenfield-taster/launchkit-shop) does the same for e-commerce storefronts.

## Quick start

```bash
npx @greenfield-taster/launchkit-landing
```

The wizard asks for:

1. **Project name** — becomes the folder name and the `name` in `package.json`.
2. **Brand colour** as a hex value (default `#6C3CE0`) — the full palette is generated from it.
3. **Theme** — `dark` (default) or `light`.
4. **Languages** — `uk`, `en` or `uk+en` (default `uk+en`).

It then copies the template, writes the palette, applies the theme, removes the locales you did not pick, installs dependencies, and prints the next step:

```bash
cd my-landing
npm run dev
```

The wizard prompts are in Ukrainian; the generated site is bilingual out of the box and every string lives in a locale file, so nothing in the output is tied to one language.

## What you get

- **Eight sections** — a fixed header that turns to glass on scroll with a burger menu on phones, a full-screen hero with an animated entrance, About with statistics, Features on a bento grid, an infinite Partners marquee, a Portfolio bento grid with hover overlays, Contact with info cards and social links, and a Footer.
- **A complete colour system** — primary scale 50–900, a complementary secondary scale, and neutrals tinted toward the brand.
- **Dark and light themes** — chosen once at scaffold time; the light theme rewrites the semantic tokens, glass and glow values, and the few component colours that depend on the background.
- **Built-in i18n** — a language context with a switcher, Ukrainian and English translations in JSON, and only the languages you picked left in the project.
- **Scroll animations** with Framer Motion, glassmorphism surfaces and a dynamic glow background.
- **Fully responsive** from phones up.

## How the palette is generated

The CLI converts the brand hex to HSL and derives three scales, then writes them into `src/styles/_variables.scss`:

- **Primary** — ten steps from 50 to 900 that keep the brand hue and vary lightness and saturation; step 500 is the colour you typed.
- **Secondary** — the same ten steps on the complementary hue (brand hue + 180°).
- **Neutrals** — white plus ten greys that carry up to 8 % of the brand's saturation, so the greys sit comfortably next to the brand colour.

Semantic tokens (`$color-background`, `$color-text-primary`, `$color-border`, the glass and glow settings) are defined on top of those scales, which is what lets the light theme be a set of token swaps rather than a second stylesheet.

## Tech stack

| | |
|---|---|
| React | 19 |
| Vite | 6 |
| Styling | SCSS with design tokens |
| Motion | Framer Motion 12 |
| Icons | Lucide React |

## Project structure of a generated site

```
my-landing/
├── src/
│   ├── components/
│   │   ├── Header/             # fixed header, glass on scroll, burger menu
│   │   ├── Hero/
│   │   ├── About/
│   │   ├── Features/           # bento grid
│   │   ├── Partners/           # infinite marquee
│   │   ├── Portfolio/          # bento grid with hover overlays
│   │   ├── Contact/
│   │   ├── Footer/
│   │   ├── AnimatedSection/    # scroll-reveal wrapper
│   │   ├── GlowBackground/     # animated glow behind the page
│   │   └── LanguageSwitcher/
│   ├── contexts/language/      # language provider and context
│   ├── data/siteData.js        # site name, navigation, content references
│   ├── locales/                # uk.json, en.json (only the ones you picked)
│   ├── styles/                 # _variables.scss, reset, main
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Customising the generated site

**Site name and navigation** — `src/data/siteData.js`. The wizard already sets `SITE_NAME` to your project name.

**Copy** — `src/locales/uk.json` and `src/locales/en.json`. Every visible string is a key there; the components read them through the language context.

**Colours** — `src/styles/_variables.scss`. Edit the scales or the semantic tokens by hand after scaffolding.

## Scripts in a generated site

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Serve the production build |

## Working on the template itself

This repository *is* the template: `cli/create.js` copies it into a new folder, skipping `cli/`, `docs/` and build output, then rewrites `package.json` and `siteData.js`, writes the palette, applies the theme and trims the locales.

```bash
git clone https://github.com/Greenfield-Taster/LaunchKit-Landing.git
cd LaunchKit-Landing
npm install
npm run dev          # run the template as a site
npm run create       # exercise the wizard locally
```

## Requirements

- Node.js 18 or newer
- npm 9 or newer

## License

[MIT](LICENSE)
