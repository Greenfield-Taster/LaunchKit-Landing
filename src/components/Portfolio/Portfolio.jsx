import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ExternalLink, ArrowUpRight } from "lucide-react";
import AnimatedSection from "../AnimatedSection/AnimatedSection";
import { useLanguage } from "../../contexts/language/useLanguage";
import "./Portfolio.scss";

const gradientStops = [
  { from: "var(--brand-primary-600)", to: "var(--brand-primary-300)" },
  { from: "var(--brand-primary-700)", to: "var(--brand-secondary-500)" },
  { from: "var(--brand-primary-800)", to: "var(--brand-primary-400)" },
  { from: "var(--brand-primary-500)", to: "var(--brand-secondary-400)" },
  { from: "var(--brand-primary-900)", to: "var(--brand-secondary-600)" },
  { from: "var(--brand-primary-600)", to: "var(--brand-secondary-500)" },
];

const PlaceholderSVG = ({ index }) => {
  const gradient = gradientStops[index % gradientStops.length];
  return (
    <svg
      className="portfolio__svg"
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`pg-${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={gradient.from} stopOpacity="0.88" />
          <stop offset="100%" stopColor={gradient.to} stopOpacity="0.52" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#pg-${index})`} />
      <circle
        cx={80 + (index % 5) * 40}
        cy={60 + (index % 4) * 20}
        r={30 + (index % 5) * 5}
        fill="var(--svg-decor-1)"
      />
      <rect
        x={200 + (index % 4) * 15}
        y={150 - (index % 4) * 10}
        width={60 + (index % 4) * 8}
        height={60 + (index % 4) * 8}
        rx="10"
        fill="var(--svg-decor-2)"
        transform={`rotate(${index * 15} ${230 + (index % 4) * 15} ${
          180 - (index % 4) * 10
        })`}
      />
      <text
        x="200"
        y="164"
        textAnchor="middle"
        fill="var(--svg-number)"
        fontSize="52"
        fontWeight="bold"
        fontFamily="Inter, sans-serif"
      >
        0{index + 1}
      </text>
    </svg>
  );
};

const Portfolio = () => {
  const { t } = useLanguage();
  const rawItems = t("portfolio.items");
  const items = useMemo(
    () => (Array.isArray(rawItems) ? rawItems : []),
    [rawItems],
  );

  const allLabel = t("portfolio.allFilter");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [activeProject, setActiveProject] = useState(null);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(items.map((item) => item.category).filter(Boolean)),
    );
    return [{ id: "ALL", label: allLabel }, ...unique.map((c) => ({ id: c, label: c }))];
  }, [items, allLabel]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === "ALL") {
      return items.map((item, idx) => ({ ...item, _origIndex: idx }));
    }
    return items
      .map((item, idx) => ({ ...item, _origIndex: idx }))
      .filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setActiveProject(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeProject]);

  const sizeClasses = [
    "portfolio__item--featured",
    "",
    "",
    "portfolio__item--tall",
    "",
    "",
  ];

  return (
    <section id="portfolio" className="portfolio">
      <div className="portfolio__container container">
        <div className="portfolio__header">
          <AnimatedSection>
            <h2 className="portfolio__title">{t("portfolio.title")}</h2>
          </AnimatedSection>

          {categories.length > 2 && (
            <div className="portfolio__filters" role="tablist">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.id}
                  className={`portfolio__filter-btn${
                    selectedCategory === cat.id
                      ? " portfolio__filter-btn--active"
                      : ""
                  }`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <motion.div layout className="portfolio__grid">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => {
              const spanClass =
                selectedCategory === "ALL"
                  ? sizeClasses[item._origIndex] || ""
                  : "";
              return (
                <motion.article
                  layout
                  key={`${item._origIndex}-${item.title}`}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className={`portfolio__item ${spanClass}`.trim()}
                  onClick={() => setActiveProject(item)}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveProject(item);
                    }
                  }}
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="portfolio__svg"
                      loading="lazy"
                    />
                  ) : (
                    <PlaceholderSVG index={item._origIndex} />
                  )}
                  <div className="portfolio__overlay">
                    <span className="portfolio__item-category">
                      {item.category}
                    </span>
                    <h3 className="portfolio__item-title">{item.title}</h3>
                    <span className="portfolio__item-cta">
                      {t("portfolio.viewDetails")}
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      <AnimatePresence>
        {activeProject && (
          <motion.div
            className="portfolio__modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveProject(null)}
          >
            <motion.div
              className="portfolio__modal"
              role="dialog"
              aria-modal="true"
              aria-label={activeProject.title}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="portfolio__modal-close"
                onClick={() => setActiveProject(null)}
                aria-label={t("portfolio.close")}
              >
                <X size={20} />
              </button>

              <div className="portfolio__modal-preview">
                {activeProject.image ? (
                  <img
                    src={activeProject.image}
                    alt={activeProject.title}
                    className="portfolio__svg"
                  />
                ) : (
                  <PlaceholderSVG index={activeProject._origIndex} />
                )}
              </div>

              <div className="portfolio__modal-body">
                <span className="portfolio__modal-badge">
                  {activeProject.category}
                </span>
                <h3 className="portfolio__modal-title">
                  {activeProject.title}
                </h3>
                {activeProject.description && (
                  <p className="portfolio__modal-desc">
                    {activeProject.description}
                  </p>
                )}

                {Array.isArray(activeProject.tags) &&
                  activeProject.tags.length > 0 && (
                    <div className="portfolio__modal-tags">
                      {activeProject.tags.map((tag) => (
                        <span key={tag} className="portfolio__modal-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                {activeProject.url && (
                  <a
                    href={activeProject.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="portfolio__modal-link"
                  >
                    {t("portfolio.liveLink")}
                    <ExternalLink size={16} />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Portfolio;
