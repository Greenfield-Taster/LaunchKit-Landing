import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import AnimatedSection from "../AnimatedSection/AnimatedSection";
import { useLanguage } from "../../contexts/language/useLanguage";
import "./FAQ.scss";

const FAQ = () => {
  const { t } = useLanguage();
  const items = t("faq.items");
  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <section id="faq" className="faq">
      <div className="faq__container container">
        <AnimatedSection className="faq__header">
          <h2 className="faq__title">{t("faq.title")}</h2>
          <p className="faq__subtitle">{t("faq.subtitle")}</p>
        </AnimatedSection>

        <div className="faq__list">
          {Array.isArray(items) &&
            items.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <AnimatedSection
                  key={idx}
                  delay={0.06 * idx}
                  className={`faq__item${isOpen ? " faq__item--open" : ""}`}
                >
                  <button
                    type="button"
                    className="faq__question"
                    aria-expanded={isOpen}
                    onClick={() => toggle(idx)}
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      size={20}
                      className={`faq__chevron${
                        isOpen ? " faq__chevron--open" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        className="faq__answer-wrapper"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                      >
                        <p className="faq__answer">{item.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </AnimatedSection>
              );
            })}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
