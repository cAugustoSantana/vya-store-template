import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "@phosphor-icons/react";
import { useStoreConfig } from "@/context/StoreSettingsContext";
import { StoreLogo } from "@/components/StoreLogo";

function whatsAppUrl(countryCode: string, number: string): string {
  const digits = `${countryCode}${number}`.replace(/\D/g, "");
  return `https://wa.me/${digits}`;
}

type StorefrontFooterProps = {
  className?: string;
};

export function StorefrontFooter({ className = "" }: StorefrontFooterProps) {
  const { t } = useTranslation();
  const year = new Date().getFullYear();
  const settings = useStoreConfig();
  const waUrl = whatsAppUrl(settings.contact.whatsappCountryCode, settings.contact.whatsappNumber);

  return (
    <footer className={`cuer-footer print:hidden ${className}`.trimEnd()}>
      <section className="cuer-footer-banner">
        <div className="cuer-container cuer-footer-banner-inner">
          <div>
            <h2 className="cuer-display" style={{ fontSize: "clamp(22px, 3vw, 32px)" }}>
              {t("footer.template.title")}
            </h2>
            <p>{t("footer.template.subtitle")}</p>
          </div>
          <a
            href="https://vya.do"
            target="_blank"
            rel="noopener noreferrer"
            className="cuer-btn cuer-label"
          >
            {t("footer.template.cta")}
            <ArrowRight size={16} weight="bold" aria-hidden />
          </a>
        </div>
      </section>

      <div className="cuer-footer-bar">
        <div className="cuer-container cuer-footer-bar-inner">
          <div className="cuer-footer-brand">
            <StoreLogo variant="footer" />
            <span>© {year}</span>
          </div>
          <div className="cuer-footer-links">
            <a href={waUrl} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              WhatsApp
            </a>
            {settings.contact.instagramUrl && (
              <a
                href={settings.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                Instagram
              </a>
            )}
            <Link to="/admin">{t("nav.admin")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
