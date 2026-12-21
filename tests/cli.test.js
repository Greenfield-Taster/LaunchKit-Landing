import { describe, it, expect, afterEach } from "vitest";
import { mkdtemp, rm, readFile } from "fs/promises";
import { existsSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import {
  isValidHex,
  normalizeHex,
  generatePalette,
  toPackageSlug,
  parseCliArgs,
} from "../cli/palette.js";
import { scaffoldLanding } from "../cli/scaffold.js";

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

  it("transliterates brand names into valid package slugs", () => {
    expect(toPackageSlug("Нова Студія")).toBe("nova-studiya");
    expect(toPackageSlug("Nova Studio")).toBe("nova-studio");
  });

  it("parses CLI flags accurately", () => {
    const args = parseCliArgs([
      "nova-site",
      "--brand",
      "Nova Studio",
      "-c",
      "#0ea5e9",
      "-t",
      "light",
      "-l",
      "uk",
      "--sections",
      "about,features,contact",
      "--no-install",
    ]);
    expect(args).toMatchObject({
      name: "nova-site",
      brand: "Nova Studio",
      color: "#0ea5e9",
      theme: "light",
      lang: "uk",
      sections: "about,features,contact",
      install: false,
    });
  });
});

describe("LaunchKit-Landing scaffoldLanding smoke test (including single-locale Windows CRLF regression)", () => {
  let tempRoot = "";

  afterEach(async () => {
    if (tempRoot && existsSync(tempRoot)) {
      await rm(tempRoot, { recursive: true, force: true });
    }
  });

  it("scaffolds a clean single-locale light-theme project with custom sections", async () => {
    tempRoot = await mkdtemp(join(tmpdir(), "lk-landing-test-"));

    const result = await scaffoldLanding({
      rawName: "Nova Studio",
      brandColor: "#0ea5e9",
      themeMode: "light",
      languages: ["uk"],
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

    // Verify en.json removed and uk.json updated with brand name
    expect(existsSync(join(result.projectDir, "src/locales/uk.json"))).toBe(true);
    expect(existsSync(join(result.projectDir, "src/locales/en.json"))).toBe(false);

    const ukJson = JSON.parse(
      await readFile(join(result.projectDir, "src/locales/uk.json"), "utf-8"),
    );
    expect(ukJson.hero.title).toBe("Nova Studio");

    // Verify LanguageProvider has no leftover import of deleted en.json
    const provider = await readFile(
      join(result.projectDir, "src/contexts/language/LanguageProvider.jsx"),
      "utf-8",
    );
    expect(provider).toContain('import uk from "../../locales/uk.json";');
    expect(provider).not.toContain("locales/en.json");
    expect(provider).toContain("const translations = { uk };");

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
    expect(html).toContain('<html lang="uk" data-theme="light">');
    expect(html).toContain("<title>Nova Studio</title>");
  });
});
