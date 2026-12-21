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
      const suffix = defaultVal ? ` \x1b[2m(${defaultVal})\x1b[0m` : "";
      rl.question(`  \x1b[36m◆\x1b[0m  ${question}${suffix}: `, (answer) => {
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
  console.log("  \x1b[1m┌  LaunchKit Landing\x1b[0m");
  console.log("  │");

  let rawName = cliArgs.name;
  let brandName = cliArgs.brand;
  let colorInput = cliArgs.color;
  let themeInput = cliArgs.theme;
  let sectionsInput = cliArgs.sections;

  if (!cliArgs.yes && (!rawName || !colorInput || !themeInput || !sectionsInput)) {
    const { rl, ask } = createPrompter();
    try {
      if (!rawName) {
        rawName = await ask("Project name");
      }
      if (!rawName) {
        console.log("  │");
        console.log("  \x1b[31m└  Project name is required.\x1b[0m\n");
        process.exit(1);
      }

      console.log("  │");
      if (!colorInput) {
        colorInput = await ask("Brand hex color", DEFAULT_COLOR);
      }

      console.log("  │");
      if (!themeInput) {
        themeInput = await ask("Theme mode [dark / light / both]", "both");
      }

      console.log("  │");
      console.log(`  │  \x1b[2mAvailable: ${ALL_SECTIONS.join(", ")}\x1b[0m`);
      if (!sectionsInput) {
        sectionsInput = await ask("Sections to include", "all");
      }
    } finally {
      rl.close();
    }
  } else {
    rawName = rawName || "my-landing";
    colorInput = colorInput || DEFAULT_COLOR;
    themeInput = themeInput || "both";
    sectionsInput = sectionsInput || "all";
    console.log(`  \x1b[32m◇\x1b[0m  Project name: ${rawName}`);
    console.log(`  \x1b[32m◇\x1b[0m  Brand hex color: ${colorInput}`);
    console.log(`  \x1b[32m◇\x1b[0m  Theme mode: ${themeInput}`);
  }

  if (!isValidHex(colorInput)) {
    console.log("  │");
    console.log(`  \x1b[31m└  Invalid hex color: ${colorInput}\x1b[0m\n`);
    process.exit(1);
  }

  const normalizedColor = normalizeHex(colorInput);
  const themeMode = themeInput.toLowerCase().trim();
  const sections = parseSectionsInput(sectionsInput);

  const previewPalette = generatePalette(normalizedColor);
  console.log("  │");
  console.log("  \x1b[32m◇\x1b[0m  Generated palette");
  console.log(renderTerminalPalettePreview(previewPalette));
  console.log("  │");

  try {
    const { packageSlug, displayBrand, installed } = await scaffoldLanding({
      rawName,
      brandName,
      brandColor: normalizedColor,
      themeMode,
      sections,
      pm,
      install: cliArgs.install,
      git: cliArgs.git,
    });

    const runCmd = pm === "npm" ? "npm run" : pm;
    console.log("  │");
    console.log(
      `  \x1b[1m└  Landing page "${displayBrand}" is ready!\x1b[0m`
    );
    console.log("");
    console.log(`     cd ${packageSlug}`);
    if (!cliArgs.install || !installed) {
      console.log(`     ${pm} install`);
    }
    console.log(`     ${runCmd} dev`);
    console.log("");
  } catch (err) {
    console.log("  │");
    console.error(`  \x1b[31m└  Error: ${err.message}\x1b[0m\n`);
    process.exit(1);
  }
}

main();
