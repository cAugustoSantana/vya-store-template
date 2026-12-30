import { useId, useState } from "react";
import { CaretDown } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { formatMoney } from "@/lib/format";
import { useStoreConfig } from "@/context/StoreSettingsContext";
import { resolvePublicProductImageUrl } from "@/lib/imageUrl";
import { hasProductImage } from "@/lib/cuerProductImage";
import { formatCartVariants } from "@/lib/cartDisplay";
import type { CartLine } from "@/types/commerce";
import type { Product } from "@shared/product.types";
import type { FulfillmentMethod, Locale } from "@shared/types";
import { chargedShippingCost } from "@shared/fulfillment";

type Props = {
  lines: CartLine[];
  total: number;
  locale: Locale;
  getProduct: (id: string) => Product | undefined;
  fulfillmentMethod?: FulfillmentMethod;
};

function OrderSummaryContent({
  lines,
  total,
  locale,
  getProduct,
  fulfillmentMethod = "delivery",
}: Props) {
  const { t } = useTranslation();
  const shippingCost = chargedShippingCost(
    fulfillmentMethod,
    useStoreConfig().shippingCost,
    lines.length > 0,
  );
  const amountDue = total + shippingCost;

  return (
    <>
      <div>
        {lines.map((line) => {
          const product = getProduct(line.productId);
          const name = product ? product.name : line.productId;
          const unitPrice = product?.price ?? 0;
          const lineTotal = unitPrice * line.quantity;
          const variants = formatCartVariants(line.productId, line.variants, locale, getProduct);
          const showImage = product ? hasProductImage(product.imageUrl) : false;

          return (
            <div key={line.lineId} className="cuer-summary-item">
              <div style={{ display: "flex", gap: 12 }}>
                <div className={`cuer-cart-thumb ${showImage ? "" : "cuer-image-placeholder"}`}>
                  {showImage && product ? (
                    <img
                      src={resolvePublicProductImageUrl(line.productId, product.imageUrl)}
                      alt=""
                    />
                  ) : null}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="cuer-total-row">
                    <h4 className="cuer-display" style={{ margin: 0, fontSize: 20, color: "var(--cuer-red)" }}>
                      {name}
                    </h4>
                    <span className="cuer-display">{formatMoney(unitPrice, locale)}</span>
                  </div>
                  {variants ? (
                    <p className="cuer-muted" style={{ margin: "6px 0 0" }}>
                      {variants}
                    </p>
                  ) : null}
                  <p className="cuer-muted" style={{ margin: "6px 0 0" }}>
                    Qty: {line.quantity}
                  </p>
                  <p className="cuer-muted" style={{ margin: "4px 0 0" }}>
                    Line: {formatMoney(lineTotal, locale)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <hr className="cuer-dash" />

      <div style={{ display: "grid", gap: 10, paddingTop: 12 }}>
        <div className="cuer-total-row">
          <span>{t("cart.subtotal")}</span>
          <span>{formatMoney(total, locale)}</span>
        </div>
        <div className="cuer-total-row">
          <span>{t("cart.shipping")}</span>
          {shippingCost > 0 ? (
            <span>{formatMoney(shippingCost, locale)}</span>
          ) : (
            <span>{t("cart.shippingFree")}</span>
          )}
        </div>
        <div className="cuer-total-row" style={{ alignItems: "end" }}>
          <span className="cuer-display" style={{ fontSize: 22 }}>
            {t("cart.total")}
          </span>
          <span className="cuer-display cuer-total-lg">{formatMoney(amountDue, locale)}</span>
        </div>
      </div>
    </>
  );
}

export function CheckoutOrderSummaryMobile({
  lines,
  total,
  locale,
  getProduct,
  fulfillmentMethod = "delivery",
}: Props) {
  const { t } = useTranslation();
  const shippingCost = chargedShippingCost(
    fulfillmentMethod,
    useStoreConfig().shippingCost,
    lines.length > 0,
  );
  const [open, setOpen] = useState(false);
  const panelId = useId();

  const firstLine = lines[0];
  const firstProduct = firstLine ? getProduct(firstLine.productId) : undefined;
  const firstName = firstProduct ? firstProduct.name : firstLine?.productId ?? "";
  const itemLabel = lines.length === 1 ? "item" : "items";
  const firstVariants = firstLine
    ? formatCartVariants(firstLine.productId, firstLine.variants, locale, getProduct)
    : "";

  return (
    <section className="cuer-panel cuer-summary-mobile">
      <button
        type="button"
        className="cuer-panel-head"
        style={{
          display: "flex",
          width: "100%",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          border: 0,
          cursor: "pointer",
          textAlign: "left",
        }}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span>
          <span className="cuer-label" style={{ display: "block" }}>
            {t("checkout.orderSummary")}
          </span>
          <span style={{ display: "block", marginTop: 6 }}>
            {firstName}
            {` · ${lines.length} ${itemLabel}`}
            {firstVariants ? ` · ${firstVariants}` : ""}
          </span>
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span className="cuer-display">{formatMoney(total + shippingCost, locale)}</span>
          <CaretDown
            size={16}
            weight="bold"
            style={{ transform: open ? "rotate(180deg)" : undefined }}
            aria-hidden
          />
        </span>
      </button>

      {open ? (
        <div id={panelId} className="cuer-panel-body">
          <OrderSummaryContent
            lines={lines}
            total={total}
            locale={locale}
            getProduct={getProduct}
            fulfillmentMethod={fulfillmentMethod}
          />
        </div>
      ) : null}
    </section>
  );
}

export function CheckoutOrderSummaryDesktop({
  lines,
  total,
  locale,
  getProduct,
  fulfillmentMethod = "delivery",
}: Props) {
  const { t } = useTranslation();

  return (
    <div className="cuer-summary-desktop-wrap">
      <section className="cuer-panel cuer-summary-desktop">
        <div className="cuer-panel-head" style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <h2 className="cuer-label" style={{ margin: 0 }}>
            {t("checkout.orderSummary")}
          </h2>
          <span>
            {lines.length} {lines.length === 1 ? "item" : "items"}
          </span>
        </div>
        <div className="cuer-panel-body">
          <OrderSummaryContent
            lines={lines}
            total={total}
            locale={locale}
            getProduct={getProduct}
            fulfillmentMethod={fulfillmentMethod}
          />
        </div>
      </section>
    </div>
  );
}
