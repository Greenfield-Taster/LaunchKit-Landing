import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";
import { useLanguage } from "../../contexts/language/useLanguage";
import { smoothScrollToY } from "../../utils/smoothScroll";
import "./BackToTop.scss";

const BackToTop = () => {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const next = window.scrollY > 500;
        setVisible((prev) => (prev === next ? prev : next));
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      className="back-to-top"
      onClick={() => smoothScrollToY(0)}
      aria-label={t("footer.backToTop")}
      title={t("footer.backToTop")}
    >
      <ArrowUp size={20} />
    </button>
  );
};

export default BackToTop;
