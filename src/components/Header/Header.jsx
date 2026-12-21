import { useState, useEffect, useCallback } from "react";
import { Menu, X } from "lucide-react";
import { useLanguage } from "../../contexts/language/useLanguage";
import { NAV_LINKS, SITE_NAME } from "../../data/siteData";
import { smoothScrollToId, smoothScrollToY } from "../../utils/smoothScroll";
import LanguageSwitcher from "../LanguageSwitcher/LanguageSwitcher";
import ThemeSwitcher from "../ThemeSwitcher/ThemeSwitcher";
import "./Header.scss";

const Header = () => {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const next = window.scrollY > 50;
        setScrolled((prev) => (prev === next ? prev : next));
        ticking = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const sectionElements = NAV_LINKS.map((l) =>
      document.getElementById(l.id),
    ).filter(Boolean);

    if (sectionElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.4] },
    );

    sectionElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  const handleNavClick = useCallback((id) => {
    setMenuOpen(false);
    smoothScrollToId(id);
  }, []);

  const toggleMenu = () => setMenuOpen((prev) => !prev);

  return (
    <header className={`header${scrolled ? " header--scrolled" : ""}`}>
      <div className="header__inner container">
        <a
          className="header__logo"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            smoothScrollToY(0);
            setActiveSection("");
          }}
        >
          {SITE_NAME}
        </a>

        <nav className="header__nav">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              className={`header__nav-link${
                activeSection === link.id ? " header__nav-link--active" : ""
              }`}
              onClick={() => handleNavClick(link.id)}
              type="button"
            >
              {t(link.translationKey)}
            </button>
          ))}
        </nav>

        <div className="header__actions">
          <ThemeSwitcher />
          <LanguageSwitcher />
          <button
            className="header__burger"
            onClick={toggleMenu}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            type="button"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <div
        className={`header__mobile-menu${
          menuOpen ? " header__mobile-menu--open" : ""
        }`}
      >
        <nav className="header__mobile-nav">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              className={`header__mobile-link${
                activeSection === link.id ? " header__mobile-link--active" : ""
              }`}
              onClick={() => handleNavClick(link.id)}
              type="button"
            >
              {t(link.translationKey)}
            </button>
          ))}
        </nav>
        <div className="header__mobile-actions">
          <ThemeSwitcher />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
};

export default Header;
