# LaunchKit Landing

> **Run with `npx` (do not use `npm i` from the npm sidebar):**
> ```bash
> npx @greenfield-taster/launchkit-landing@latest
> ```
> *Note: The `npm i` box in the right sidebar is hardcoded by npmjs.com for all packages. Because LaunchKit Landing is an interactive project generator CLI (with 0 runtime dependencies), always launch it with `npx`.*

A command-line tool that scaffolds a modern, high-converting one-page landing site in React 19. Choose a project name, one brand hex color, a theme mode (`dark`, `light`, or `both` with an interactive toggle), locales (`uk`, `en`, or `uk+en`), and which sections to include — and get a clean, production-ready project in seconds.

- **npm:** https://www.npmjs.com/package/@greenfield-taster/launchkit-landing
- **Sister package:** [`@greenfield-taster/launchkit-shop`](https://www.npmjs.com/package/@greenfield-taster/launchkit-shop) scaffolds full e-commerce storefronts using the same color engine.

## Quick start

Interactive wizard:

```bash
npx @greenfield-taster/launchkit-landing@latest
```

Non-interactive CLI flags:

```bash
npx @greenfield-taster/launchkit-landing nova-studio --brand "Nova Studio" --color #0ea5e9 --theme both --lang uk+en --git -y
```

Then start the dev server:

```bash
cd nova-studio
npm run dev
```

### CLI options

| Option | Description | Default |
|---|---|---|
| `<name>` or `--name <slug>` | Target folder and valid npm package slug (Cyrillic names are transliterated automatically) | Prompted |
| `--brand "<Name>"` | Display brand name written to `siteData.js`, locale hero titles, and `index.html` | `<name>` |
| `-c, --color <hex>` | Primary brand hex color (`#rgb` or `#rrggbb`) | `#6c3ce0` |
| `-t, --theme <dark\|light\|both>` | Lock to `dark` or `light`, or choose `both` to enable a live theme switcher in the header | `both` |
| `-l, --lang <uk\|en\|uk+en>` | Locales to keep in the generated site (unused locale files and imports are removed cleanly) | `uk+en` |
| `--sections <all\|list>` | Comma-separated section IDs to enable (e.g. `about,features,pricing,faq,contact`) | `all` |
| `--pm <npm\|pnpm\|yarn\|bun>` | Package manager used to install dependencies | Auto-detected |
| `--git` | Initialize a fresh Git repository in the generated folder | `false` |
| `--no-install` | Skip running package installation | `false` |
| `-y, --yes` | Run non-interactively using defaults for any omitted options | `false` |

## What's new in 1.1.1

- **Instant zero-dependency `npx` startup** — the CLI package itself now ships with `0` runtime dependencies so `npx @greenfield-taster/launchkit-landing@latest` launches the interactive prompt immediately, while placing `react`, `react-dom`, `framer-motion`, and `lucide-react` cleanly into the generated site's `dependencies`.
- **Clearer `npx` instructions on npm** — highlighted `npx` command directly in the package description and top callout so users don't accidentally run npm's hardcoded `npm i` sidebar snippet.
- **CSS custom-property theming & live Dark/Light toggle** — replaced brittle regex file patching with `:root` / `[data-theme]` CSS custom properties (`ThemeProvider` + `ThemeSwitcher`). Decorative SVGs in `Portfolio` and `Partners` now automatically inherit your custom brand palette and active theme.
- **5 new conversion-focused components** — `Pricing` (3 tiers with a Monthly/Yearly `-20%` toggle), `Testimonials` (client quotes with ratings and avatars), `FAQ` (animated Framer Motion accordion), `CTABanner` (pre-footer call-to-action), and `BackToTop`.
- **Validated lead-capture contact form** — `Contact` now includes a full validated form with loading/success states, clickable `mailto:` and `tel:` cards, localized labels, and out-of-the-box `VITE_CONTACT_WEBHOOK_URL` webhook support.
- **Interactive Portfolio** — category filter tabs with Framer Motion layout animations, real image support with dynamic SVG fallbacks, and an accessible case-study modal.
- **Upgraded CLI, SEO & stack** — upgraded to Vite 7, React 19.2, and ESLint 9; fixed single-locale generation on Windows (`\r\n` CRLF); added CLI flags, ANSI terminal palette preview, WCAG contrast checks, brand-tinted SVG favicon, scroll-spy active navigation, and dynamic OpenGraph metadata (`useSeoMeta`).

## What you get

- **Modular section architecture** — toggle or reorder sections (`about`, `features`, `portfolio`, `pricing`, `testimonials`, `partners`, `faq`, `cta`, `contact`) in `src/data/siteData.js` or directly during CLI scaffolding; navigation links adapt automatically.
- **Complete color system** — primary scale `50–900`, complementary secondary scale `50–900`, brand-tinted neutrals `0–900`, and WCAG-checked contrast on primary buttons.
- **Dark, Light, or Dual theme** — glassmorphism cards, dynamic floating glow background, and crisp typography tailored for both dark and light surfaces.
- **Built-in i18n & SEO** — lightweight language context with `localStorage` persistence, Ukrainian (`uk.json`) and English (`en.json`) translations, and automatic `<title>`, `<meta name="description">`, `<html lang>`, and OpenGraph updates.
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
| Linting | ESLint 9 (flat config, included in generated sites) |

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
│   ├── locales/                 # uk.json, en.json (trimmed to selected languages)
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
- **All visible copy & items:** `src/locales/uk.json` and/or `src/locales/en.json`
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
