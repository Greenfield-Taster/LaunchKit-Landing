import { useState } from "react";
import { Check } from "lucide-react";
import AnimatedSection from "../AnimatedSection/AnimatedSection";
import { useLanguage } from "../../contexts/language/useLanguage";
import { smoothScrollToId } from "../../utils/smoothScroll";
import "./Pricing.scss";

const Pricing = () => {
  const { t } = useLanguage();
  const [yearly, setYearly] = useState(true);
  const plans = t("pricing.plans");

  const handleSelectPlan = () => {
    smoothScrollToId("contact");
  };

  return (
    <section id="pricing" className="pricing">
      <div className="pricing__container container">
        <AnimatedSection className="pricing__header">
          <h2 className="pricing__title">{t("pricing.title")}</h2>
          <p className="pricing__subtitle">{t("pricing.subtitle")}</p>

          <div className="pricing__toggle" role="group">
            <button
              type="button"
              className={`pricing__toggle-btn${
                !yearly ? " pricing__toggle-btn--active" : ""
              }`}
              onClick={() => setYearly(false)}
            >
              {t("pricing.monthly")}
            </button>
            <button
              type="button"
              className={`pricing__toggle-btn${
                yearly ? " pricing__toggle-btn--active" : ""
              }`}
              onClick={() => setYearly(true)}
            >
              {t("pricing.yearly")}
              <span className="pricing__discount-pill">
                {t("pricing.discountBadge")}
              </span>
            </button>
          </div>
        </AnimatedSection>

        <div className="pricing__grid">
          {Array.isArray(plans) &&
            plans.map((plan, idx) => (
              <AnimatedSection
                key={plan.name || idx}
                delay={0.1 * idx}
                className={`pricing__card${
                  plan.popular ? " pricing__card--popular" : ""
                }`}
              >
                {plan.popular && (
                  <span className="pricing__popular-badge">
                    {t("pricing.popularBadge")}
                  </span>
                )}
                <div className="pricing__card-top">
                  <h3 className="pricing__plan-name">{plan.name}</h3>
                  <p className="pricing__plan-desc">{plan.description}</p>
                </div>

                <div className="pricing__price-row">
                  <span className="pricing__price">
                    {yearly ? plan.priceYearly : plan.priceMonthly}
                  </span>
                  <span className="pricing__period">
                    {yearly
                      ? t("pricing.periodYear")
                      : t("pricing.periodMonth")}
                  </span>
                </div>

                <ul className="pricing__features">
                  {Array.isArray(plan.features) &&
                    plan.features.map((feat, fIdx) => (
                      <li key={fIdx} className="pricing__feature">
                        <Check size={18} className="pricing__feature-icon" />
                        <span>{feat}</span>
                      </li>
                    ))}
                </ul>

                <button
                  type="button"
                  onClick={handleSelectPlan}
                  className={`pricing__cta${
                    plan.popular ? " pricing__cta--primary" : ""
                  }`}
                >
                  {t("pricing.cta")}
                </button>
              </AnimatedSection>
            ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
