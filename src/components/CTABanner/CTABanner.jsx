import { ArrowRight } from "lucide-react";
import AnimatedSection from "../AnimatedSection/AnimatedSection";
import { useLanguage } from "../../contexts/language/useLanguage";
import { smoothScrollToId } from "../../utils/smoothScroll";
import "./CTABanner.scss";

const CTABanner = () => {
  const { t } = useLanguage();

  const scrollToContact = () => {
    smoothScrollToId("contact");
  };

  return (
    <section id="cta" className="cta-banner">
      <div className="container">
        <AnimatedSection className="cta-banner__box">
          <div className="cta-banner__content">
            <h2 className="cta-banner__title">{t("cta.title")}</h2>
            <p className="cta-banner__subtitle">{t("cta.subtitle")}</p>
          </div>
          <button
            type="button"
            className="cta-banner__btn"
            onClick={scrollToContact}
          >
            <span>{t("cta.button")}</span>
            <ArrowRight size={18} />
          </button>
        </AnimatedSection>
      </div>
    </section>
  );
};

export default CTABanner;
