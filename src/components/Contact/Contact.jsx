import { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2 } from "lucide-react";
import AnimatedSection from "../AnimatedSection/AnimatedSection";
import { useLanguage } from "../../contexts/language/useLanguage";
import { SOCIAL_LINKS, ICON_MAP } from "../../data/siteData";
import "./Contact.scss";

const WEBHOOK_URL = import.meta.env?.VITE_CONTACT_WEBHOOK_URL || "";

const Contact = () => {
  const { t } = useLanguage();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const contactItems = [
    {
      icon: Mail,
      label: t("contact.emailLabel"),
      value: t("contact.email"),
      href: `mailto:${t("contact.email")}`,
    },
    {
      icon: Phone,
      label: t("contact.phoneLabel"),
      value: t("contact.phone"),
      href: `tel:${String(t("contact.phone")).replace(/\s+/g, "")}`,
    },
    {
      icon: MapPin,
      label: t("contact.addressLabel"),
      value: t("contact.address"),
      href: null,
    },
  ];

  const validate = () => {
    const next = {};
    if (formData.name.trim().length < 2) {
      next.name = t("contact.form.errors.name");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      next.email = t("contact.form.errors.email");
    }
    if (formData.message.trim().length < 10) {
      next.message = t("contact.form.errors.message");
    }
    return next;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      if (WEBHOOK_URL) {
        await fetch(WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      } else {
        await new Promise((res) => setTimeout(res, 450));
      }
      setIsSuccess(true);
      setFormData({ name: "", email: "", message: "" });
      setTimeout(() => setIsSuccess(false), 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="contact">
      <div className="contact__container container">
        <AnimatedSection className="contact__header">
          <h2 className="contact__title">{t("contact.title")}</h2>
          <p className="contact__subtitle">{t("contact.subtitle")}</p>
        </AnimatedSection>

        <div className="contact__layout">
          <AnimatedSection className="contact__form-card" direction="left">
            <form onSubmit={handleSubmit} className="contact__form" noValidate>
              <div className="contact__field">
                <label htmlFor="contact-name" className="contact__label">
                  {t("contact.form.name")}
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={t("contact.form.namePlaceholder")}
                  className={`contact__input${
                    errors.name ? " contact__input--error" : ""
                  }`}
                />
                {errors.name && (
                  <span className="contact__error">{errors.name}</span>
                )}
              </div>

              <div className="contact__field">
                <label htmlFor="contact-email" className="contact__label">
                  {t("contact.form.email")}
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t("contact.form.emailPlaceholder")}
                  className={`contact__input${
                    errors.email ? " contact__input--error" : ""
                  }`}
                />
                {errors.email && (
                  <span className="contact__error">{errors.email}</span>
                )}
              </div>

              <div className="contact__field">
                <label htmlFor="contact-message" className="contact__label">
                  {t("contact.form.message")}
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={t("contact.form.messagePlaceholder")}
                  className={`contact__textarea${
                    errors.message ? " contact__input--error" : ""
                  }`}
                />
                {errors.message && (
                  <span className="contact__error">{errors.message}</span>
                )}
              </div>

              {isSuccess && (
                <div className="contact__success" role="status">
                  <CheckCircle2 size={18} />
                  <span>{t("contact.form.success")}</span>
                </div>
              )}

              <button
                type="submit"
                className="contact__submit"
                disabled={isSubmitting}
              >
                <span>
                  {isSubmitting
                    ? t("contact.form.submitting")
                    : t("contact.form.submit")}
                </span>
                <Send size={16} />
              </button>
            </form>
          </AnimatedSection>

          <div className="contact__info-col">
            <div className="contact__cards">
              {contactItems.map((item, index) => {
                const Icon = item.icon;
                const CardTag = item.href ? "a" : "div";
                return (
                  <AnimatedSection
                    key={item.label}
                    delay={0.08 * (index + 1)}
                  >
                    <CardTag
                      href={item.href || undefined}
                      className="contact__card"
                    >
                      <div className="contact__card-icon">
                        <Icon size={22} />
                      </div>
                      <div className="contact__card-text">
                        <span className="contact__card-label">
                          {item.label}
                        </span>
                        <span className="contact__card-value">
                          {item.value}
                        </span>
                      </div>
                    </CardTag>
                  </AnimatedSection>
                );
              })}
            </div>

            <div className="contact__socials">
              {SOCIAL_LINKS.map((link, index) => {
                const Icon = ICON_MAP[link.name];
                if (!Icon) return null;
                return (
                  <AnimatedSection
                    key={link.name}
                    className="contact__social-wrapper"
                    delay={0.06 * (index + 1)}
                    direction="up"
                  >
                    <a
                      href={link.url}
                      className="contact__social-link"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.name}
                    >
                      <Icon size={20} />
                    </a>
                  </AnimatedSection>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
