import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ShoppingCart } from "@phosphor-icons/react";
import { useStoreConfig } from "@/context/StoreSettingsContext";
import { useCart } from "@/context/CartContext";
import { StoreLogo } from "@/components/StoreLogo";
import type { Locale } from "@shared/types";

export function StorefrontHeader() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const settings = useStoreConfig();
  const { lines, openDrawer } = useCart();
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <header className="cuer-header print:hidden">
      <div className="cuer-container cuer-header-inner">
        <Link to="/" className="cuer-header-brand">
          <StoreLogo variant="header" />
        </Link>

        <div className="cuer-header-actions">
          <div className="cuer-locale" role="group" aria-label={t("locale.switchTo")}>
            {settings.supportedLocales.map((l) => {
              const active = l === locale;
              return (
                <button
                  key={l}
                  type="button"
                  className="cuer-label"
                  aria-pressed={active}
                  onClick={() => i18n.changeLanguage(l)}
                >
                  {t(`locale.${l}`)}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={openDrawer}
            className="cuer-cart-btn"
            aria-label={t("cart.title")}
          >
            <ShoppingCart size={20} weight="bold" aria-hidden />
            <span className="cuer-sr-only" aria-live="polite">
              {itemCount}
            </span>
            {itemCount > 0 && (
              <span className="cuer-cart-badge cuer-label" aria-hidden="true">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
