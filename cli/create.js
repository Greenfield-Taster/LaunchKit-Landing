#!/usr/bin/env node

import { spawn } from "child_process";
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
import {
  promptText,
  promptSelect,
  promptMultiSelect,
  formatStartCommand,
  copyToClipboard,
} from "./prompts.js";

const SECTION_OPTIONS = [
  { value: "about", label: "About", hint: "Company story & key metrics", checked: true },
  { value: "features", label: "Services", hint: "Capabilities & feature cards", checked: true },
  { value: "portfolio", label: "Portfolio", hint: "Case studies & detail modal", checked: true },
  { value: "pricing", label: "Pricing", hint: "Monthly / yearly plans toggle", checked: true },
  { value: "testimonials", label: "Testimonials", hint: "Client reviews & ratings", checked: true },
  { value: "partners", label: "Partners", hint: "Partner brand logos", checked: true },
  { value: "faq", label: "FAQ", hint: "Accordion questions & answers", checked: true },
  { value: "cta", label: "CTA Banner", hint: "Conversion callout block", checked: true },
  { value: "contact", label: "Contact", hint: "Lead form & contact details", checked: true },
];

function parseSectionsInput(input) {
  if (!input || input.trim().toLowerCase() === "all") return ALL_SECTIONS;
  const picked = input
    .split(/[+, ]+/)
    .map((s) => s.trim().toLowerCase())
    .filter((s) => ALL_SECTIONS.includes(s));
  return picked.length > 0 ? picked : ALL_SECTIONS;
}

function parseLangInput(input) {
  if (!input) return ["en"];
  const valid = ["en", "uk"];
  const picked = input
    .split(/[+, ]+/)
    .map((s) => s.trim().toLowerCase())
    .filter((s) => valid.includes(s));
  return picked.length > 0 ? [...new Set(picked)] : ["en"];
}

function resolveThemeFromSelection(values) {
  const hasDark = values.includes("dark");
  const hasLight = values.includes("light");
  if (hasDark && hasLight) return "both";
  return hasLight ? "light" : "dark";
}

async function main() {
  const cliArgs = parseCliArgs(process.argv.slice(2));
  const pm = detectPackageManager(cliArgs.pm);

  console.log("");
  console.log("  \x1b[1m┌  LaunchKit Landing\x1b[0m");
  console.log("  │");

  let rawName = cliArgs.name;
  const brandName = cliArgs.brand;
  let colorInput = cliArgs.color;
  let themeMode = cliArgs.theme ? cliArgs.theme.toLowerCase().trim() : "";
  let languages = cliArgs.lang ? parseLangInput(cliArgs.lang) : null;
  let sections = cliArgs.sections ? parseSectionsInput(cliArgs.sections) : null;

  if (!cliArgs.yes) {
    if (!rawName) {
      rawName = await promptText("Project name");
    } else {
      console.log(`  \x1b[32m◇\x1b[0m  Project name: \x1b[2m${rawName}\x1b[0m`);
    }

    if (!rawName) {
      console.log("  │");
      console.log("  \x1b[31m└  Project name is required.\x1b[0m\n");
      process.exit(1);
    }

    console.log("  │");
    if (!colorInput) {
      colorInput = await promptText("Brand hex color", DEFAULT_COLOR);
    } else {
      console.log(`  \x1b[32m◇\x1b[0m  Brand hex color: \x1b[2m${colorInput}\x1b[0m`);
    }

    if (!isValidHex(colorInput)) {
      console.log("  │");
      console.log(`  \x1b[31m└  Invalid hex color: ${colorInput}\x1b[0m\n`);
      process.exit(1);
    }

    console.log("  │");
    if (!themeMode) {
      const pickedThemes = await promptMultiSelect({
        message: "Color themes",
        minSelected: 1,
        options: [
          { value: "dark", label: "Dark theme", hint: "Sleek dark glassmorphism", checked: true },
          { value: "light", label: "Light theme", hint: "Clean light surfaces", checked: true },
        ],
        formatSummary: (vals) =>
          vals.length === 2 ? "Dark + Light (with switcher)" : vals[0] === "light" ? "Light only" : "Dark only",
      });
      themeMode = resolveThemeFromSelection(pickedThemes);
    } else {
      console.log(`  \x1b[32m◇\x1b[0m  Color themes: \x1b[2m${themeMode}\x1b[0m`);
    }

    console.log("  │");
    if (!languages) {
      languages = await promptMultiSelect({
        message: "Site languages",
        minSelected: 1,
        options: [
          { value: "en", label: "English (en)", hint: "Default primary locale", checked: true },
          { value: "uk", label: "Ukrainian (uk)", hint: "Optional secondary locale", checked: false },
        ],
      });
    } else {
      console.log(`  \x1b[32m◇\x1b[0m  Site languages: \x1b[2m${languages.join(", ")}\x1b[0m`);
    }

    console.log("  │");
    if (!sections) {
      sections = await promptMultiSelect({
        message: "Landing sections",
        minSelected: 1,
        options: SECTION_OPTIONS,
        formatSummary: (vals, opts) =>
          vals.length === SECTION_OPTIONS.length
            ? `All ${vals.length} sections`
            : opts.map((o) => o.label).join(", "),
      });
    } else {
      console.log(`  \x1b[32m◇\x1b[0m  Landing sections: \x1b[2m${sections.join(", ")}\x1b[0m`);
    }
  } else {
    rawName = rawName || "my-landing";
    colorInput = colorInput || DEFAULT_COLOR;
    themeMode = themeMode || "both";
    languages = languages || ["en"];
    sections = sections || ALL_SECTIONS;
    console.log(`  \x1b[32m◇\x1b[0m  Project name: \x1b[2m${rawName}\x1b[0m`);
    console.log(`  \x1b[32m◇\x1b[0m  Brand hex color: \x1b[2m${colorInput}\x1b[0m`);
    console.log(`  \x1b[32m◇\x1b[0m  Color themes: \x1b[2m${themeMode}\x1b[0m`);
    console.log(`  \x1b[32m◇\x1b[0m  Site languages: \x1b[2m${languages.join(", ")}\x1b[0m`);
  }

  if (!isValidHex(colorInput)) {
    console.log("  │");
    console.log(`  \x1b[31m└  Invalid hex color: ${colorInput}\x1b[0m\n`);
    process.exit(1);
  }

  const normalizedColor = normalizeHex(colorInput);
  const previewPalette = generatePalette(normalizedColor);

  console.log("  │");
  console.log("  \x1b[32m◇\x1b[0m  Generated palette");
  console.log(renderTerminalPalettePreview(previewPalette));
  console.log("  │");

  try {
    const { projectDir, packageSlug, displayBrand, installed } = await scaffoldLanding({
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

    const startCmd = formatStartCommand(
      packageSlug,
      pm,
      Boolean(cliArgs.install && installed)
    );

    console.log("  │");
    console.log(`  │  Run command:  \x1b[36m${startCmd}\x1b[0m`);

    if (!cliArgs.yes && process.stdin.isTTY && process.stdout.isTTY) {
      console.log("  │");
      const action = await promptSelect({
        message: "Quick launch",
        options: [
          {
            value: "copy",
            label: `Copy "${startCmd}" to clipboard`,
            summary: "Copied command to clipboard",
          },
          ...(cliArgs.install && installed
            ? [
                {
                  value: "run",
                  label: "Copy command & start dev server now",
                  summary: "Starting dev server",
                },
              ]
            : []),
          {
            value: "exit",
            label: "Finish",
            summary: "Done",
          },
        ],
      });

      if (action === "copy" || action === "run") {
        const copied = await copyToClipboard(startCmd);
        console.log("  │");
        if (copied) {
          console.log(
            `  \x1b[1m└  Ready! Paste (${process.platform === "darwin" ? "Cmd+V" : "Ctrl+V"}) to run "${displayBrand}".\x1b[0m\n`
          );
        } else {
          console.log(`  \x1b[1m└  Landing page "${displayBrand}" is ready!\x1b[0m\n`);
        }

        if (action === "run") {
          const runArgs = pm === "npm" ? ["run", "dev"] : ["dev"];
          const devProc = spawn(pm, runArgs, {
            cwd: projectDir,
            stdio: "inherit",
            shell: true,
          });
          devProc.on("exit", (code) => process.exit(code ?? 0));
          return;
        }
      } else {
        console.log("  │");
        console.log(`  \x1b[1m└  Landing page "${displayBrand}" is ready!\x1b[0m\n`);
      }
    } else {
      console.log("  │");
      console.log(`  \x1b[1m└  Landing page "${displayBrand}" is ready!\x1b[0m\n`);
    }
  } catch (err) {
    console.log("  │");
    console.error(`  \x1b[31m└  Error: ${err.message}\x1b[0m\n`);
    process.exit(1);
  }
}

main();
