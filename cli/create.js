#!/usr/bin/env node

import { createInterface } from "readline";
import {
  isValidHex,
  normalizeHex,
  generatePalette,
  renderTerminalPalettePreview,
  detectPackageManager,
  ALL_SECTIONS,
  parseCliArgs,
} from "./palette.js";
import { scaffoldLanding, DEFAULT_COLOR } from "./scaffold.js";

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

main();
