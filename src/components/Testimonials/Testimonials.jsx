import { Star, Quote } from "lucide-react";
import AnimatedSection from "../AnimatedSection/AnimatedSection";
import { useLanguage } from "../../contexts/language/useLanguage";
import "./Testimonials.scss";

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

const Testimonials = () => {
  const { t } = useLanguage();
  const items = t("testimonials.items");

  return (
    <section id="testimonials" className="testimonials">
      <div className="testimonials__container container">
        <AnimatedSection className="testimonials__header">
          <h2 className="testimonials__title">{t("testimonials.title")}</h2>
          <p className="testimonials__subtitle">
            {t("testimonials.subtitle")}
          </p>
        </AnimatedSection>

        <div className="testimonials__grid">
          {Array.isArray(items) &&
            items.map((item, idx) => (
              <AnimatedSection
                key={idx}
                delay={0.1 * idx}
                className="testimonials__card"
              >
                <div className="testimonials__top">
                  <div className="testimonials__stars" aria-label="5 out of 5">
                    {[...Array(5)].map((_, sIdx) => (
                      <Star
                        key={sIdx}
                        size={16}
                        fill="currentColor"
                        className="testimonials__star"
                      />
                    ))}
                  </div>
                  <Quote size={22} className="testimonials__quote-icon" />
                </div>

                <p className="testimonials__quote">“{item.quote}”</p>

                <div className="testimonials__author">
                  <div className="testimonials__avatar">
                    {getInitials(item.author)}
                  </div>
                  <div>
                    <div className="testimonials__name">{item.author}</div>
                    <div className="testimonials__role">{item.role}</div>
                  </div>
                </div>
              </AnimatedSection>
            ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
