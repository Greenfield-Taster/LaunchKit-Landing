#!/usr/bin/env node

import {
  isValidHex,
  normalizeHex,
  generatePalette,
  renderTerminalPalettePreview,
  detectPackageManager,
  ALL_SECTIONS,
  parseCliArgs,
} from "./palette.js";
import {
  scaffoldLanding,
  installDependencies,
  DEFAULT_COLOR,
} from "./scaffold.js";
import {
  promptText,
  promptConfirm,
  promptMultiSelect,
  promptFinalLaunch,
} from "./prompts.js";
import { initLocalGitRepo, runInteractiveGitFlow } from "./gitSetup.js";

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
  const rawArgv = process.argv.slice(2);
  const cliArgs = parseCliArgs(rawArgv);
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
          vals.length === 2
            ? "Dark + Light (with switcher)"
            : vals[0] === "light"
              ? "Light only"
              : "Dark only",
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
    if (cliArgs.yes) {
      const { projectDir, packageSlug, displayBrand, installed } =
        await scaffoldLanding({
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

      await promptFinalLaunch({
        projectDir,
        packageSlug,
        displayBrand,
        projectLabel: "Landing page",
        pm,
        installed: Boolean(cliArgs.install && installed),
      });
      return;
    }

    const { projectDir, packageSlug, displayBrand } = await scaffoldLanding({
      rawName,
      brandName,
      brandColor: normalizedColor,
      themeMode,
      languages,
      sections,
      pm,
      install: false,
      git: false,
    });

    let installed = false;
    if (rawArgv.includes("--no-install")) {
      console.log("  \x1b[32m◇\x1b[0m  Skipped dependency installation (--no-install)");
    } else {
      console.log("  │");
      const wantInstall = await promptConfirm({
        message: `Install dependencies now with ${pm}?`,
        defaultValue: true,
      });
      if (wantInstall) {
        installed = await installDependencies(pm, projectDir, false);
      }
    }

    if (rawArgv.includes("--git")) {
      await initLocalGitRepo(projectDir, { interactive: true, silent: false });
    } else {
      await runInteractiveGitFlow({ projectDir, packageSlug });
    }

    await promptFinalLaunch({
      projectDir,
      packageSlug,
      displayBrand,
      projectLabel: "Landing page",
      pm,
      installed,
    });
  } catch (err) {
    console.log("  │");
    console.error(`  \x1b[31m└  Error: ${err.message}\x1b[0m\n`);
    process.exit(1);
  }
}

main();
