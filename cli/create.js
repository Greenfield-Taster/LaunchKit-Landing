#!/usr/bin/env node

import { createInterface } from "readline";
import { cp, readFile, writeFile, mkdir, unlink } from "fs/promises";
import { existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";
import {
  isValidHex,
  normalizeHex,
  generatePalette,
  buildColorBlock,
  renderTerminalPalettePreview,
  toPackageSlug,
  detectPackageManager,
  ALL_SECTIONS,
  parseCliArgs,
} from "./palette.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const TEMPLATE_DIR = resolve(__dirname, "..");
const DEFAULT_COLOR = "#6c3ce0";

function createPrompter() {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const ask = (question, defaultVal = "") =>
    new Promise((res) => {
      const suffix = defaultVal ? ` (${defaultVal})` : "";
      rl.question(`${question}${suffix}: `, (answer) => {
        res(answer.trim() || defaultVal);
      });
    });
  return { rl, ask };
}

function escapeJsString(str) {
  return String(str).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

async function applyColors(projectDir, hex) {
  const varsFile = resolve(projectDir, "src/styles/_variables.scss");
  let content = await readFile(varsFile, "utf-8");

  const palette = generatePalette(hex);
  const newColors = buildColorBlock(palette);

  content = content.replace(
    /\$brand-primary-50:[\s\S]*?\$neutral-900:[^;]*;/,
    newColors
  );

  content = content.replace(
    /\$color-on-primary-static:[^;]*;/,
    `$color-on-primary-static: ${palette.onPrimary};`
  );

  await writeFile(varsFile, content, "utf-8");

  const faviconFile = resolve(projectDir, "public/favicon.svg");
  if (existsSync(faviconFile)) {
    let svg = await readFile(faviconFile, "utf-8");
    svg = svg
      .replace(/<rect([^>]*?)fill="#[0-9a-fA-F]{6}"/, `<rect$1fill="${palette.primary[500]}"`)
      .replace(/<path([^>]*?)fill="#[0-9a-fA-F]{6}"/, `<path$1fill="${palette.onPrimary}"`);
    await writeFile(faviconFile, svg, "utf-8");
  }

  return palette;
}

async function updatePackageJson(projectDir, packageSlug) {
  const pkgFile = resolve(projectDir, "package.json");
  const pkg = JSON.parse(await readFile(pkgFile, "utf-8"));

  const templateOnlyDeps = ["vitest"];
  const devDependencies = {};
  for (const [name, version] of Object.entries(pkg.devDependencies || {})) {
    if (!templateOnlyDeps.includes(name)) {
      devDependencies[name] = version;
    }
  }

  const newPkg = {
    name: packageSlug,
    version: "0.1.0",
    private: true,
    type: "module",
    scripts: {
      dev: "vite",
      build: "vite build",
      lint: "eslint .",
      preview: "vite preview",
    },
    dependencies: pkg.dependencies || {},
    devDependencies,
  };

  await writeFile(pkgFile, JSON.stringify(newPkg, null, 2) + "\n", "utf-8");
}

async function updateSiteConfig(projectDir, brandName, themeMode, sections) {
  const safeBrand = escapeJsString(brandName);
  const siteDataFile = resolve(projectDir, "src/data/siteData.js");
  let content = await readFile(siteDataFile, "utf-8");

  content = content.replace(
    /export const SITE_NAME = ".*?";/,
    `export const SITE_NAME = "${safeBrand}";`
  );

  content = content.replace(
    /export const THEME_MODE = ".*?";/,
    `export const THEME_MODE = "${themeMode}";`
  );

  if (Array.isArray(sections) && sections.length > 0) {
    const formatted = JSON.stringify(sections);
    content = content.replace(
      /export const ENABLED_SECTIONS = \[[\s\S]*?\];/,
      `export const ENABLED_SECTIONS = ${formatted};`
    );
  }

  await writeFile(siteDataFile, content, "utf-8");
}

async function updateIndexHtml(projectDir, brandName, themeMode, primaryLang) {
  const htmlFile = resolve(projectDir, "index.html");
  if (!existsSync(htmlFile)) return;

  const initialTheme = themeMode === "light" ? "light" : "dark";
  let html = await readFile(htmlFile, "utf-8");
  html = html
    .replace(/<html[^>]*>/, `<html lang="${primaryLang}" data-theme="${initialTheme}">`)
    .replace(/<title>.*?<\/title>/, `<title>${brandName}</title>`);

  await writeFile(htmlFile, html, "utf-8");
}

async function setupLanguages(projectDir, languages, brandName) {
  const localesDir = resolve(projectDir, "src/locales");
  const providerFile = resolve(
    projectDir,
    "src/contexts/language/LanguageProvider.jsx"
  );

  const allLocales = ["uk", "en"];
  for (const locale of allLocales) {
    const localeFile = resolve(localesDir, `${locale}.json`);
    if (!languages.includes(locale)) {
      if (existsSync(localeFile)) {
        await unlink(localeFile);
      }
    } else if (existsSync(localeFile)) {
      const json = JSON.parse(await readFile(localeFile, "utf-8"));
      if (json.hero && json.hero.title === "Your Brand") {
        json.hero.title = brandName;
      }
      await writeFile(localeFile, JSON.stringify(json, null, 2) + "\n", "utf-8");
    }
  }

  let content = await readFile(providerFile, "utf-8");

  // CRLF-safe removal of existing locale import lines
  for (const lang of allLocales) {
    const importRegex = new RegExp(
      `^import\\s+${lang}\\s+from\\s+["']\\.\\.\\/\\.\\.\\/locales\\/${lang}\\.json["'];?\\r?\\n`,
      "m"
    );
    content = content.replace(importRegex, "");
  }

  const newImportLines = languages.map(
    (lang) => `import ${lang} from "../../locales/${lang}.json";`
  );

  content = content.replace(
    /import \{ LanguageContext \} from "\.\/LanguageContext";/,
    `import { LanguageContext } from "./LanguageContext";\n${newImportLines.join("\n")}`
  );

  const translationsObj = `{ ${languages.join(", ")} }`;
  content = content.replace(
    /const translations = \{[^}]*\};/,
    `const translations = ${translationsObj};`
  );

  await writeFile(providerFile, content, "utf-8");
}

async function writeGeneratedReadme(
  projectDir,
  brandName,
  packageSlug,
  brandColor,
  themeMode,
  languages,
  pm
) {
  const runCmd = pm === "npm" ? "npm run" : pm;
  const content = `# ${brandName}

Modern landing page scaffolded with [\`@greenfield-taster/launchkit-landing\`](https://www.npmjs.com/package/@greenfield-taster/launchkit-landing).

- **Brand primary color:** \`${brandColor}\`
- **Theme mode:** \`${themeMode}\`
- **Locales:** \`${languages.join(", ")}\`
- **Package name:** \`${packageSlug}\`

## Getting started

\`\`\`bash
${pm} install
${runCmd} dev
\`\`\`

## Scripts

- \`${runCmd} dev\` — start the Vite development server
- \`${runCmd} build\` — build the production bundle into \`dist/\`
- \`${runCmd} preview\` — preview the production build locally
- \`${runCmd} lint\` — run ESLint checks

## Customization guide

- **Brand name, active sections, social links & theme mode:** \`src/data/siteData.js\`
- **Copy & translations:** \`src/locales/\`
- **Contact form webhook:** set \`VITE_CONTACT_WEBHOOK_URL\` in \`.env\` (see \`.env.example\`)
- **Design tokens & color scales:** \`src/styles/_variables.scss\`
`;
  await writeFile(resolve(projectDir, "README.md"), content, "utf-8");
}

export async function scaffoldLanding({
  rawName,
  brandName,
  brandColor = DEFAULT_COLOR,
  themeMode = "both",
  languages = ["uk", "en"],
  sections = ALL_SECTIONS,
  cwd = process.cwd(),
  pm = "npm",
  install = true,
  git = false,
  silent = false,
}) {
  const packageSlug = toPackageSlug(rawName);
  const displayBrand = brandName || rawName.trim();
  const normalizedColor = normalizeHex(brandColor || DEFAULT_COLOR);
  const projectDir = resolve(cwd, packageSlug);

  if (existsSync(projectDir)) {
    throw new Error(`Папка "${packageSlug}" вже існує.`);
  }

  if (!isValidHex(normalizedColor)) {
    throw new Error(`Невірний hex колір: ${brandColor}`);
  }

  const validThemes = ["dark", "light", "both"];
  if (!validThemes.includes(themeMode)) {
    throw new Error(`Невірна тема: ${themeMode}. Доступні: dark, light, both`);
  }

  const validLangs = ["uk", "en"];
  if (!Array.isArray(languages) || languages.length === 0) {
    throw new Error("Оберіть хоча б одну мову (uk, en).");
  }
  for (const lang of languages) {
    if (!validLangs.includes(lang)) {
      throw new Error(`Невідома мова: ${lang}. Доступні: uk, en`);
    }
  }

  await mkdir(projectDir, { recursive: true });

  const SKIP = [
    "node_modules",
    ".git",
    ".github",
    "dist",
    "dist-ssr",
    "coverage",
    "docs",
    "cli",
    "tests",
    ".claude",
    ".env",
    ".npmignore",
    ".gitignore",
    "gitignore.template",
    "package-lock.json",
    "LICENSE",
    "README.md",
  ];

  await cp(TEMPLATE_DIR, projectDir, {
    recursive: true,
    filter: (src) => {
      if (src === TEMPLATE_DIR) return true;
      const rel = src.slice(TEMPLATE_DIR.length).replace(/\\/g, "/");
      const topSegment = rel.split("/").filter(Boolean)[0];
      return !SKIP.includes(topSegment);
    },
  });

  const gitignoreTemplate = resolve(TEMPLATE_DIR, "gitignore.template");
  if (existsSync(gitignoreTemplate)) {
    await cp(gitignoreTemplate, resolve(projectDir, ".gitignore"));
  }

  await updatePackageJson(projectDir, packageSlug);
  await updateSiteConfig(projectDir, displayBrand, themeMode, sections);
  const palette = await applyColors(projectDir, normalizedColor);
  await setupLanguages(projectDir, languages, displayBrand);
  await updateIndexHtml(projectDir, displayBrand, themeMode, languages[0]);
  await writeGeneratedReadme(
    projectDir,
    displayBrand,
    packageSlug,
    normalizedColor,
    themeMode,
    languages,
    pm
  );

  if (git) {
    try {
      execSync("git init", { cwd: projectDir, stdio: "ignore" });
    } catch {}
  }

  if (install) {
    if (!silent) console.log(`Встановлюю залежності через ${pm}...`);
    try {
      execSync(`${pm} install`, { cwd: projectDir, stdio: silent ? "ignore" : "inherit" });
    } catch {
      if (!silent) {
        console.log(`${pm} install не вдалось. Запустіть вручну:`);
        console.log(`  cd ${packageSlug} && ${pm} install`);
      }
    }
  }

  return { projectDir, packageSlug, displayBrand, palette, normalizedColor };
}

function parseSectionsInput(input) {
  if (!input || input.trim().toLowerCase() === "all") return ALL_SECTIONS;
  const picked = input
    .split(/[+, ]+/)
    .map((s) => s.trim().toLowerCase())
    .filter((s) => ALL_SECTIONS.includes(s));
  return picked.length > 0 ? picked : ALL_SECTIONS;
}

async function main() {
  const cliArgs = parseCliArgs(process.argv.slice(2));
  const pm = detectPackageManager(cliArgs.pm);

  console.log("");
  console.log("  LaunchKit Landing — створення нового лендінгу");
  console.log("  =============================================");
  console.log("");

  let rawName = cliArgs.name;
  let brandName = cliArgs.brand;
  let colorInput = cliArgs.color;
  let themeInput = cliArgs.theme;
  let langInput = cliArgs.lang;
  let sectionsInput = cliArgs.sections;

  if (!cliArgs.yes && (!rawName || !colorInput || !themeInput || !langInput)) {
    const { rl, ask } = createPrompter();
    try {
      if (!rawName) {
        rawName = await ask("Назва проекту / бренду");
      }
      if (!rawName) {
        console.log("Назва проекту обов'язкова.");
        process.exit(1);
      }

      console.log("");
      console.log("  Основний колір бренду — кнопки, акценти, градієнти.");
      if (!colorInput) {
        colorInput = await ask("Hex колір", DEFAULT_COLOR);
      }

      console.log("");
      if (!themeInput) {
        themeInput = await ask("Тема сайту (dark, light, both)", "both");
      }

      console.log("");
      if (!langInput) {
        langInput = await ask("Мови сайту (uk, en, uk+en)", "uk+en");
      }

      console.log("");
      console.log(`  Доступні секції: ${ALL_SECTIONS.join(", ")}`);
      if (!sectionsInput) {
        sectionsInput = await ask("Які секції включити ('all' або список через кому)", "all");
      }
    } finally {
      rl.close();
    }
  } else {
    rawName = rawName || "my-landing";
    colorInput = colorInput || DEFAULT_COLOR;
    themeInput = themeInput || "both";
    langInput = langInput || "uk+en";
    sectionsInput = sectionsInput || "all";
  }

  if (!isValidHex(colorInput)) {
    console.log(`Невірний hex колір: ${colorInput}`);
    process.exit(1);
  }

  const normalizedColor = normalizeHex(colorInput);
  const themeMode = themeInput.toLowerCase().trim();
  const languages = langInput
    .split("+")
    .map((l) => l.trim().toLowerCase())
    .filter(Boolean);
  const sections = parseSectionsInput(sectionsInput);

  const previewPalette = generatePalette(normalizedColor);
  console.log("");
  console.log("  Прев'ю згенерованої палітри:");
  console.log(renderTerminalPalettePreview(previewPalette));
  console.log("");

  try {
    const { packageSlug, displayBrand } = await scaffoldLanding({
      rawName,
      brandName,
      brandColor: normalizedColor,
      themeMode,
      languages,
      sections,
      pm,
      install: cliArgs.install,
      git: cliArgs.git,
    });

    const runCmd = pm === "npm" ? "npm run" : pm;
    console.log("");
    console.log(`  Готово! Лендінг "${displayBrand}" створено в папці "${packageSlug}".`);
    console.log("  Запускайте:");
    console.log(`    cd ${packageSlug}`);
    if (!cliArgs.install) {
      console.log(`    ${pm} install`);
    }
    console.log(`    ${runCmd} dev`);
    console.log("");
  } catch (err) {
    console.error(`Помилка: ${err.message}`);
    process.exit(1);
  }
}

const isDirectRun =
  process.argv[1] &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  main();
}
