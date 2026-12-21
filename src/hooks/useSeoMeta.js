import { useEffect } from "react";
import { SITE_NAME } from "../data/siteData";
import { useLanguage } from "../contexts/language/useLanguage";

function upsertMeta(key, content, attr = "name") {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function useSeoMeta() {
  const { language, t } = useLanguage();

  useEffect(() => {
    const heroTitle = t("hero.title");
    const description = t("meta.description");
    const title =
      heroTitle && heroTitle !== "hero.title" && heroTitle !== SITE_NAME
        ? `${SITE_NAME} — ${heroTitle}`
        : SITE_NAME;

    document.title = title;
    if (description && description !== "meta.description") {
      upsertMeta("description", description, "name");
      upsertMeta("og:description", description, "property");
    }
    upsertMeta("og:title", title, "property");
    upsertMeta("og:type", "website", "property");
    upsertMeta(
      "og:locale",
      language === "uk" ? "uk_UA" : "en_US",
      "property",
    );
  }, [language, t]);
}
