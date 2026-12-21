import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useLanguage } from "../../contexts/language/useLanguage";
import { smoothScrollToElement } from "../../utils/smoothScroll";
import "./Hero.scss";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (delay) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay, ease: [0.4, 0, 0.2, 1] },
  }),
};

const Hero = () => {
  const { t } = useLanguage();

  const handleCtaClick = (e) => {
    const nextSection =
      e.currentTarget.closest("section")?.nextElementSibling ||
      document.querySelector("main > section:nth-of-type(2)");
    if (nextSection) {
      smoothScrollToElement(nextSection);
    }
  };

  return (
    <section className="hero">
      <div className="hero__content container">
        <motion.h1
          className="hero__title"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0}
        >
          {t("hero.title")}
        </motion.h1>

        <motion.p
          className="hero__subtitle"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.2}
        >
          {t("hero.subtitle")}
        </motion.p>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.4}
        >
          <button
            className="hero__cta"
            type="button"
            onClick={handleCtaClick}
          >
            <span>{t("hero.cta")}</span>
            <ArrowDown size={20} className="hero__cta-icon" />
          </button>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
