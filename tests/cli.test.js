import { describe, it, expect, afterEach } from "vitest";
import { mkdtemp, rm, readFile } from "fs/promises";
import { existsSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import {
  COLOR_PRESETS,
  getColorPreset,
  renderInlineSwatches,
  isValidHex,
  normalizeHex,
  generatePalette,
  toPackageSlug,
  parseCliArgs,
} from "../cli/palette.js";
import { scaffoldLanding } from "../cli/scaffold.js";
import { formatStartCommand } from "../cli/prompts.js";

describe("LaunchKit-Landing palette & CLI helpers", () => {
  it("validates and normalizes hex values", () => {
    expect(isValidHex("#6c3ce0")).toBe(true);
    expect(isValidHex("0af")).toBe(true);
    expect(isValidHex("invalid")).toBe(false);
    expect(normalizeHex("0AF")).toBe("#00aaff");
  });

  it("computes WCAG contrast text color on bright vs dark brand primaries", () => {
    expect(generatePalette("#6c3ce0").onPrimary).toBe("#ffffff");
    expect(generatePalette("#fde047").onPrimary).not.toBe("#ffffff");
  });

  it("exposes 8 curated color presets with custom secondary pairings and 5-swatch previews", () => {
    expect(COLOR_PRESETS).toHaveLength(8);
    for (const preset of COLOR_PRESETS) {
      expect(isValidHex(preset.primaryHex)).toBe(true);
      expect(isValidHex(preset.secondaryHex)).toBe(true);
      const pal = generatePalette(preset.primaryHex, {
        secondaryHex: preset.secondaryHex,
      });
      expect(pal.primary[500]).toBe(preset.primaryHex);
      expect(pal.secondary[500]).toBe(preset.secondaryHex);
      const swatches = renderInlineSwatches(pal);
      expect((swatches.match(/██/g) || []).length).toBe(5);
    }
    expect(getColorPreset("tokyo-night")?.primaryHex).toBe("#5b7cfa");
    expect(getColorPreset("colorblind")?.secondaryHex).toBe("#e69f00");
  });

  it("normalizes brand names into valid package slugs", () => {
    expect(toPackageSlug("Nova Studio!")).toBe("nova-studio");
    expect(toPackageSlug("My Cool Brand")).toBe("my-cool-brand");
  });

  it("parses CLI flags accurately", () => {
    const args = parseCliArgs([
      "nova-site",
      "--brand",
      "Nova Studio",
      "-p",
      "tokyo-night",
      "-c",
      "#0ea5e9",
      "-t",
      "light",
      "-l",
      "en,uk",
      "--sections",
      "about,features,contact",
      "--no-install",
    ]);
    expect(args).toMatchObject({
      name: "nova-site",
      brand: "Nova Studio",
      preset: "tokyo-night",
      color: "#0ea5e9",
      theme: "light",
      lang: "en,uk",
      sections: "about,features,contact",
      install: false,
    });
    expect(formatStartCommand("nova-site", "npm", true)).toContain("cd nova-site");
    expect(formatStartCommand("nova-site", "npm", true)).toContain("npm run dev");
  });
});

describe("LaunchKit-Landing scaffoldLanding smoke test", () => {
  let tempRoot = "";

  afterEach(async () => {
    if (tempRoot && existsSync(tempRoot)) {
      await rm(tempRoot, { recursive: true, force: true });
    }
  });

  it("scaffolds a clean English light-theme project with custom sections", async () => {
    tempRoot = await mkdtemp(join(tmpdir(), "lk-landing-test-"));

    const result = await scaffoldLanding({
      rawName: "Nova Studio",
      brandColor: "#0ea5e9",
      themeMode: "light",
      sections: ["about", "features", "pricing", "faq", "contact"],
      cwd: tempRoot,
      install: false,
      silent: true,
    });

    expect(result.packageSlug).toBe("nova-studio");
    const pkg = JSON.parse(
      await readFile(join(result.projectDir, "package.json"), "utf-8"),
    );
    expect(pkg.dependencies.react).toBeDefined();
    expect(pkg.dependencies["framer-motion"]).toBeDefined();
    expect(pkg.devDependencies.vite).toBeDefined();
    expect(pkg.devDependencies.vitest).toBeUndefined();

    expect(existsSync(join(result.projectDir, ".gitignore"))).toBe(true);
    expect(existsSync(join(result.projectDir, ".github"))).toBe(false);
    expect(existsSync(join(result.projectDir, "cli"))).toBe(false);
    expect(existsSync(join(result.projectDir, "tests"))).toBe(false);

    expect(existsSync(join(result.projectDir, "src/locales/en.json"))).toBe(true);
    expect(existsSync(join(result.projectDir, "src/locales/uk.json"))).toBe(false);
    const enJson = JSON.parse(
      await readFile(join(result.projectDir, "src/locales/en.json"), "utf-8"),
    );
    expect(enJson.hero.title).toBe("Nova Studio");

    const siteData = await readFile(
      join(result.projectDir, "src/data/siteData.js"),
      "utf-8",
    );
    expect(siteData).toContain('export const SITE_NAME = "Nova Studio";');
    expect(siteData).toContain('export const THEME_MODE = "light";');
    expect(siteData).toContain(
      'export const ENABLED_SECTIONS = ["about","features","pricing","faq","contact"];',
    );

    const html = await readFile(
      join(result.projectDir, "index.html"),
      "utf-8",
    );
    expect(html).toContain('<html lang="en" data-theme="light">');
    expect(html).toContain("<title>Nova Studio</title>");
  });

  it("supports multi-locale en+uk scaffolding when selected", async () => {
    tempRoot = await mkdtemp(join(tmpdir(), "lk-landing-i18n-"));

    const result = await scaffoldLanding({
      rawName: "Dual Lang",
      preset: "tokyo-night",
      themeMode: "both",
      languages: ["en", "uk"],
      cwd: tempRoot,
      install: false,
      git: true,
      silent: true,
    });

    expect(existsSync(join(result.projectDir, ".git"))).toBe(true);
    const vars = await readFile(
      join(result.projectDir, "src/styles/_variables.scss"),
      "utf-8",
    );
    expect(vars).toContain("$brand-primary-500: #5b7cfa;");
    expect(vars).toContain("$brand-secondary-500: #2ac3de;");
    expect(existsSync(join(result.projectDir, "src/locales/en.json"))).toBe(true);
    expect(existsSync(join(result.projectDir, "src/locales/uk.json"))).toBe(true);

    const provider = await readFile(
      join(result.projectDir, "src/contexts/language/LanguageProvider.jsx"),
      "utf-8",
    );
    expect(provider).toContain("const translations = { en, uk };");
  });
});
