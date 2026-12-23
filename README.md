# LaunchKit Landing

> **Run with `npx` (do not use `npm i` from the npm sidebar):**
> ```bash
> npx @greenfield-taster/launchkit-landing@latest
> ```
> *Note: The `npm i` box in the right sidebar is hardcoded by npmjs.com for all packages. Because LaunchKit Landing is an interactive project generator CLI (with 0 runtime dependencies), always launch it with `npx`.*

A command-line tool that scaffolds a modern, high-converting one-page landing site in React 19. Choose a project name, one brand hex color, a theme mode (`dark`, `light`, or `both` with an interactive toggle), and which sections to include — and get a clean, production-ready project in seconds.

- **npm:** https://www.npmjs.com/package/@greenfield-taster/launchkit-landing
- **Sister package:** [`@greenfield-taster/launchkit-shop`](https://www.npmjs.com/package/@greenfield-taster/launchkit-shop) scaffolds full e-commerce storefronts using the same color engine.

## Quick start

Interactive wizard:

```bash
npx @greenfield-taster/launchkit-landing@latest
```

Non-interactive CLI flags:

```bash
npx @greenfield-taster/launchkit-landing nova-studio --brand "Nova Studio" --preset tokyo-night --theme both --lang en,uk --git -y
```

Then start the dev server (single copyable command, also offered for 1-key clipboard copy at the end of the CLI):

```bash
cd nova-studio && npm run dev
```

### CLI options

| Option | Description | Default |
|---|---|---|
| `<name>` or `--name <slug>` | Target folder and valid npm package slug | Prompted |
| `--brand "<Name>"` | Display brand name written to `siteData.js`, locale hero titles, and `index.html` | `<name>` |
| `-p, --preset <id>` | Built-in color scheme (`terracotta`, `violet`, `tokyo-night`, `ocean`, `emerald`, `solarized-sand`, `rose`, `colorblind`) | `violet` |
| `-c, --color <hex>` | Custom primary brand hex color (`#rgb` or `#rrggbb`) | `#6c3ce0` |
| `-t, --theme <dark\|light\|both>` | Lock to `dark` or `light`, or choose `both` to enable a live theme switcher in the header | `both` |
| `-l, --lang <en\|uk\|en,uk>` | Comma-separated locales to include (`en` default, optional `uk`) | `en` |
| `--sections <all\|list>` | Comma-separated section IDs to enable (e.g. `about,features,pricing,faq,contact`) | `all` |
| `--pm <npm\|pnpm\|yarn\|bun>` | Package manager used to install dependencies | Auto-detected |
| `--git` | Initialize a fresh Git repository in the generated folder | `false` |
| `--no-install` | Skip running package installation | `false` |
| `-y, --yes` | Run non-interactively using defaults for any omitted options | `false` |

## What's new in 1.5.0

- **Visual color scheme picker with live 5-swatch previews** — pick from 8 designer & accessible color schemes (`Warm Terracotta`, `Royal Violet`, `Tokyo Night`, `Ocean Breeze`, `Nordic Emerald`, `Editorial Sand`, `Rose Studio`, and Okabe-Ito `Colorblind-Friendly`) with 5 ANSI truecolor swatches (`██ ██ ██ ██ ██`) rendered right beside each scheme name, or choose `Custom hex color...` to generate scales from any `#hex`.
- **Step-by-step install, Git & GitHub repository setup** — clear sequential `Yes / No` prompts ask whether to install dependencies now and whether to initialize Git. Choosing Git initializes `main` with an initial commit and lets you link your GitHub account, create a new Public or Private GitHub repository, and push automatically (via GitHub CLI `gh` or a Personal Access Token), or connect an existing remote URL.
- **Interactive CLI checkboxes & streamlined launch step** — pick Dark/Light themes, site languages (`English` default + optional `Ukrainian`), and page sections using arrow-key + spacebar checkboxes (`◼` / `◻`, `A` to toggle all), then choose between launching the Vite dev server immediately or copying `cd <project> && npm run dev` to your clipboard.
- **60/120fps smooth scrolling & GPU-optimized ambient glow** — replaced expensive `filter: blur(150px)` animated-scale fixed layers with zero-filter GPU `radial-gradient` + `translate3d` orbs, eliminated CSS `transition: all` conflicts with Framer Motion scroll reveals, and added an interruptible `requestAnimationFrame` smooth-scroll engine that targets the next active section cleanly.
- **English CLI & extensible multi-locale architecture** — all wizard prompts and code are in English, with `en` enabled by default and optional `uk` locale selection that automatically removes unused locale files and toggles `LanguageSwitcher`.
- **Polished, aligned CLI terminal UI** — uniform vertical guide rail, solid truecolor block swatches (`██`) for Primary, Secondary, and Neutral scales, quiet spinner-driven dependency installation, and ESLint 10 (zero deprecation warnings).
- **Instant zero-dependency `npx` startup** — the CLI package ships with `0` runtime dependencies so `npx @greenfield-taster/launchkit-landing@latest` launches immediately.
- **CSS custom-property theming & live Dark/Light toggle** — replaced brittle regex file patching with `:root` / `[data-theme]` CSS custom properties (`ThemeProvider` + `ThemeSwitcher`). Decorative SVGs in `Portfolio` and `Partners` now automatically inherit your custom brand palette and active theme.
- **5 new conversion-focused components** — `Pricing` (3 tiers with a Monthly/Yearly `-20%` toggle), `Testimonials` (client quotes with ratings and avatars), `FAQ` (animated Framer Motion accordion), `CTABanner` (pre-footer call-to-action), and `BackToTop`.
- **Validated lead-capture contact form** — `Contact` now includes a full validated form with loading/success states, clickable `mailto:` and `tel:` cards, localized labels, and out-of-the-box `VITE_CONTACT_WEBHOOK_URL` webhook support.
- **Interactive Portfolio** — category filter tabs with Framer Motion layout animations, real image support with dynamic SVG fallbacks, and an accessible case-study modal.
- **Upgraded CLI, SEO & stack** — upgraded to Vite 7, React 19.2, and ESLint 9; fixed single-locale generation on Windows (`\r\n` CRLF); added CLI flags, ANSI terminal palette preview, WCAG contrast checks, brand-tinted SVG favicon, scroll-spy active navigation, and dynamic OpenGraph metadata (`useSeoMeta`).

## What you get

- **Modular section architecture** — toggle or reorder sections (`about`, `features`, `portfolio`, `pricing`, `testimonials`, `partners`, `faq`, `cta`, `contact`) in `src/data/siteData.js` or directly during CLI scaffolding; navigation links adapt automatically.
- **Complete color system** — primary scale `50–900`, complementary secondary scale `50–900`, brand-tinted neutrals `0–900`, and WCAG-checked contrast on primary buttons.
- **Dark, Light, or Dual theme** — glassmorphism cards, dynamic floating glow background, and crisp typography tailored for both dark and light surfaces.
- **Extensible locale structure & SEO** — all visible copy lives in `src/locales/en.json` (add additional `<lang>.json` files anytime to activate `LanguageSwitcher`), paired with automatic `<title>`, `<meta name="description">`, and OpenGraph updates.
- **Accessible motion** — Framer Motion scroll reveals, layout transitions, and marquee animations that respect `prefers-reduced-motion`.

## How the palette is generated

`cli/palette.js` converts your brand hex color to HSL, derives three scales plus WCAG button-text contrast, and writes them into `src/styles/_variables.scss`:

- **Primary (`$brand-primary-50` – `900`)** — ten steps preserving your brand hue; step `500` is your exact normalized color.
- **Secondary (`$brand-secondary-50` – `900`)** — ten steps on the complementary hue (`hue + 180°`).
- **Neutrals (`$neutral-0` – `900`)** — white plus ten greys tinted with up to `8%` of the brand's saturation.
- **Theme tokens (`main.scss`)** — semantic surface, text, border, glass, and SVG tokens map cleanly to `[data-theme="dark"]` and `[data-theme="light"]`.

## Tech stack

| Layer | Technology |
|---|---|
| UI | React 19 |
| Bundler | Vite 7 |
| Motion | Framer Motion 12 |
| Styling | SCSS design tokens + CSS custom properties |
| Icons | Lucide React |
| Linting | ESLint 10 (flat config, included in generated sites) |

## Generated project structure

```text
my-landing/
├── public/
│   └── favicon.svg              # auto-tinted to your brand color
├── src/
│   ├── components/
│   │   ├── Header/              # sticky glass header, scroll-spy, mobile drawer
│   │   ├── Hero/                # animated hero entrance
│   │   ├── About/               # company story & key stats
│   │   ├── Features/            # bento services grid
│   │   ├── Portfolio/           # filterable bento grid & case-study modal
│   │   ├── Pricing/             # monthly/yearly pricing cards
│   │   ├── Testimonials/        # client review cards
│   │   ├── Partners/            # dual-row infinite marquee
│   │   ├── FAQ/                 # animated accordion
│   │   ├── CTABanner/           # pre-footer call-to-action banner
│   │   ├── Contact/             # validated lead form, contact cards & socials
│   │   ├── Footer/              # navigation, socials & copyright
│   │   ├── BackToTop/           # floating scroll-to-top button
│   │   ├── AnimatedSection/     # reduced-motion-aware scroll reveal wrapper
│   │   ├── GlowBackground/      # ambient animated background orbs
│   │   ├── LanguageSwitcher/    # locale toggle pill
│   │   └── ThemeSwitcher/       # dark/light theme toggle pill
│   ├── contexts/                # LanguageProvider & ThemeProvider
│   ├── data/
│   │   └── siteData.js          # SITE_NAME, THEME_MODE, ENABLED_SECTIONS, socials
│   ├── hooks/
│   │   └── useSeoMeta.js        # dynamic document title & OpenGraph tags
│   ├── locales/                 # en.json (all visible copy in one place)
│   ├── styles/                  # _variables.scss, _reset.scss, main.scss
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
└── vite.config.js
```

## Customizing a generated site

- **Brand name, theme mode, enabled sections & social links:** `src/data/siteData.js`
- **All visible copy & items:** `src/locales/en.json`
- **Contact form webhook:** set `VITE_CONTACT_WEBHOOK_URL` in `.env` (supports Formspree, Telegram bot workers, Zapier, or any JSON endpoint)
- **Colors & design tokens:** `src/styles/_variables.scss` and `src/styles/main.scss`

## Working on the template repository

```bash
git clone https://github.com/Greenfield-Taster/LaunchKit-Landing.git
cd LaunchKit-Landing
npm install
npm run dev      # run the landing page locally
npm run lint     # check code quality with ESLint 9
npm test         # run Vitest unit & CLI scaffolding smoke tests
npm run build    # verify production bundle
npm run create   # test the interactive CLI wizard locally
```

## Requirements

- Node.js 18 or newer
- npm 9 or newer (or pnpm / yarn / bun)

## License

[MIT](LICENSE)
