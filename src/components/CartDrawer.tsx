import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Minus, Plus, Trash, X } from "@phosphor-icons/react";
import { useCart } from "@/context/CartContext";
import { useProducts } from "@/context/ProductsContext";
import { formatCartVariants } from "@/lib/cartDisplay";
import { resolvePublicProductImageUrl } from "@/lib/imageUrl";
import { formatMoney } from "@/lib/format";
import { getLocalized } from "@/lib/localized";
import { useStoreConfig } from "@/context/StoreSettingsContext";
import { hasProductImage } from "@/lib/cuerProductImage";
import type { Locale } from "@shared/types";

export function CartDrawer() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const {
    lines,
    removeLine,
    updateLineQuantity,
    total,
    taxAmount,
    grandTotal,
    isDrawerOpen,
    closeDrawer,
  } = useCart();
  const { getProduct } = useProducts();
  const settings = useStoreConfig();
  const taxPercent = Math.round(settings.taxRate * 100);
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="presentation">
      <button
        type="button"
        className="cuer-cart-overlay"
        aria-label={t("cart.close")}
        onClick={closeDrawer}
      />

      <aside
        className="cuer-cart-drawer animate-slide-in"
        aria-label={t("cart.title")}
        role="dialog"
        aria-modal="true"
      >
        <div className="cuer-cart-head">
          <div>
            <h2 className="cuer-display" style={{ margin: 0, fontSize: 28, color: "var(--cuer-red)" }}>
              {t("cart.title")}
            </h2>
            <p className="cuer-muted" style={{ margin: "6px 0 0" }}>
              {t("cart.itemsSelected", { count: lines.length })}
            </p>
            <span className="cuer-sr-only" aria-live="polite">
              {itemCount}
            </span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="cuer-icon-btn"
            aria-label={t("cart.close")}
          >
            <X size={20} weight="bold" aria-hidden />
          </button>
        </div>

        <div className="cuer-cart-body">
          {lines.map((line) => {
            const product = getProduct(line.productId);
            const name = product ? getLocalized(product.name, locale) : line.productId;
            const unitPrice = product?.price ?? 0;
            const lineTotal = unitPrice * line.quantity;
            const showImage = product ? hasProductImage(product.imageUrl) : false;

            return (
              <div className="cuer-cart-line" key={line.lineId}>
                <div
                  className={`cuer-cart-thumb ${showImage ? "" : "cuer-image-placeholder"}`}
                >
                  {showImage && product ? (
                    <img
                      src={resolvePublicProductImageUrl(line.productId, product.imageUrl)}
                      alt=""
                    />
                  ) : null}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <h3 className="cuer-display" style={{ margin: 0, fontSize: 20, color: "var(--cuer-red)" }}>
                      {name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => removeLine(line.lineId)}
                      className="cuer-icon-btn"
                      aria-label={t("cart.remove")}
                    >
                      <Trash size={18} aria-hidden />
                    </button>
                  </div>
                  <p className="cuer-muted" style={{ margin: "6px 0 12px" }}>
                    {formatCartVariants(line.productId, line.variants, locale, getProduct)}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div className="cuer-qty">
                      <button
                        type="button"
                        className="cuer-qty-minus"
                        onClick={() => updateLineQuantity(line.lineId, line.quantity - 1)}
                        aria-label={t("productDetail.decreaseQty")}
                      >
                        <Minus size={14} weight="bold" aria-hidden />
                      </button>
                      <span className="cuer-display" aria-live="polite">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        className="cuer-qty-plus"
                        onClick={() => updateLineQuantity(line.lineId, line.quantity + 1)}
                        aria-label={t("productDetail.increaseQty")}
                      >
                        <Plus size={14} weight="bold" aria-hidden />
                      </button>
                    </div>
                    <span className="cuer-display">{formatMoney(lineTotal, locale)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="cuer-cart-foot">
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>{t("cart.subtotal")}</span>
              <span>{formatMoney(total, locale)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>{t("cart.tax", { percent: taxPercent })}</span>
              <span>{formatMoney(taxAmount, locale)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>{t("cart.shipping")}</span>
              <span>{t("cart.shippingTbc")}</span>
            </div>
            <p className="cuer-muted" style={{ margin: 0, fontSize: 14 }}>
              {t("cart.shippingNote")}
            </p>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end" }}>
              <span className="cuer-display" style={{ fontSize: 22 }}>
                {t("cart.total")}
              </span>
              <span className="cuer-display" style={{ fontSize: 32, color: "var(--cuer-ink)" }}>
                {formatMoney(grandTotal, locale)}
              </span>
            </div>
          </div>

          <Link
            to="/checkout"
            onClick={closeDrawer}
            className="cuer-btn cuer-btn-primary cuer-label"
            style={{ width: "100%", marginTop: 16 }}
          >
            {t("cart.proceedCheckout")}
            <ArrowRight size={20} weight="bold" aria-hidden />
          </Link>
        </div>
      </aside>
    </div>
  );
}
