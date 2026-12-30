import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Bank } from "@phosphor-icons/react";
import { fetchPublicOrder } from "@/lib/api";
import { useActiveOrder } from "@/hooks/useActiveOrder";
import { ProofUpload } from "@/components/ProofUpload";
import { WhatsAppProofButton } from "@/components/WhatsAppProofButton";
import { CollapsibleCard } from "@/components/CollapsibleCard";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { CuerLoadingScreen } from "@/components/CuerLoadingScreen";
import { CuerMessageScreen } from "@/components/CuerMessageScreen";
import { formatMoney } from "@/lib/format";
import { resolvePublicProductImageUrl } from "@/lib/imageUrl";
import { hasProductImage } from "@/lib/cuerProductImage";
import { useProducts } from "@/context/ProductsContext";
import type { PublicOrder } from "@/types/commerce";
import type { Locale } from "@shared/types";

function formatVariantSummary(
  variants: Record<string, string>,
  quantity: number,
  quantityLabel: string,
): string {
  const parts = Object.entries(variants).map(([key, value]) => {
    const label = key.charAt(0).toUpperCase() + key.slice(1);
    const val = value.charAt(0).toUpperCase() + value.slice(1);
    return `${label}: ${val}`;
  });
  parts.push(`${quantityLabel}: ${quantity}`);
  return parts.join(" • ");
}

function formatConfirmedDate(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleDateString(locale, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function PaymentPage() {
  const { displayId } = useParams<{ displayId: string }>();
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const { setActiveOrder } = useActiveOrder();
  const { getProduct } = useProducts();
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!displayId) return;
    setLoading(true);
    setError(null);
    try {
      const data = (await fetchPublicOrder(displayId)) as PublicOrder;
      setOrder(data);
      setActiveOrder(displayId);
    } catch {
      setError(t("common.error"));
    } finally {
      setLoading(false);
    }
  }, [displayId, setActiveOrder, t]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <CuerLoadingScreen label={t("common.loading")} />;
  }

  if (error || !order) {
    return (
      <CuerMessageScreen
        title={error ?? t("common.error")}
        actionLabel={t("common.continueShopping")}
      />
    );
  }

  const bt = order.payment.bankTransfer;
  const totalFormatted = formatMoney(order.total, locale);
  const subtotal = order.items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shippingCost = Number.isFinite(order.shippingCost) ? order.shippingCost : 0;
  const isPickup = order.fulfillment === "pickup";
  const proofSubmitted =
    order.hasProof || order.paymentProofMethod === "whatsapp";
  const canUpload =
    order.estado === "payment_confirmation_pending" && !proofSubmitted;
  const confirmedDate = formatConfirmedDate(order.createdAt, locale);
  const statusLabel = t(`orderStatus.${order.estado}`, { defaultValue: order.estado });

  return (
    <div className="cuer-page">
      <StorefrontHeader />
      <main className="cuer-main cuer-container cuer-pay">
        <div className="cuer-pay-hero">
          <p className="cuer-script">{t("payment.almostDone")}</p>
          <h1 className="cuer-heading cuer-display">{t("payment.confirmedTitle")}</h1>
          <p className="cuer-pay-id cuer-display">{order.displayId}</p>
          <p className="cuer-pay-total cuer-display">{totalFormatted}</p>
          <p className="cuer-muted" style={{ margin: 0 }}>
            {t("payment.confirmedOn", {
              displayId: order.displayId,
              date: confirmedDate,
            })}
          </p>
          <p className="cuer-banner-status" role="status">
            {statusLabel}
          </p>
        </div>

        {proofSubmitted ? (
          <div className="cuer-banner-status" role="status" style={{ marginBottom: 16 }}>
            {order.paymentProofMethod === "whatsapp"
              ? t("admin.proofWhatsApp")
              : t("payment.proofUploaded")}
          </div>
        ) : (
          <div className="cuer-banner-status" style={{ marginBottom: 16 }}>
            <p className="cuer-label" style={{ margin: 0 }}>
              {t("payment.nextStep")}
            </p>
            <p style={{ margin: "8px 0 0" }}>{t("payment.nextStepHint")}</p>
          </div>
        )}

        <section className="cuer-panel" style={{ marginBottom: 16 }}>
          <div className="cuer-panel-head" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Bank size={20} weight="bold" aria-hidden />
            <h2 className="cuer-label" style={{ margin: 0 }}>
              {t("payment.bankDetails")}
            </h2>
          </div>
          <div className="cuer-panel-body">
            <div className="cuer-bank">{bt.instructions}</div>
            <hr className="cuer-dash" />
            <dl style={{ margin: 0, display: "grid", gap: 10 }}>
              {bt.referenceHint ? (
                <div className="cuer-total-row">
                  <dt>{t("payment.reference")}</dt>
                  <dd style={{ margin: 0, textAlign: "right" }}>{bt.referenceHint}</dd>
                </div>
              ) : null}
              <div className="cuer-total-row">
                <dt>{t("payment.total")}</dt>
                <dd className="cuer-display" style={{ margin: 0 }}>
                  {totalFormatted}
                </dd>
              </div>
            </dl>
            <p className="cuer-muted" style={{ margin: 0 }}>
              {t("payment.leaveHint")}
            </p>
          </div>
        </section>

        {!proofSubmitted && (
          <section className="cuer-panel" style={{ marginBottom: 16 }}>
            <div className="cuer-panel-head">
              <h2 className="cuer-label" style={{ margin: 0 }}>
                {t("payment.uploadProof")}
              </h2>
            </div>
            <div className="cuer-panel-body">
              <ProofUpload
                displayId={order.displayId}
                disabled={!canUpload}
                onUploaded={() => void load()}
              />
              <WhatsAppProofButton
                displayId={order.displayId}
                buyerName={order.buyerName}
                totalFormatted={totalFormatted}
                locale={order.locale as "es" | "en"}
                disabled={!canUpload}
                onSent={() => void load()}
                buttonClassName="cuer-btn cuer-btn-secondary cuer-label"
              />
            </div>
          </section>
        )}

        <CollapsibleCard title={t("payment.orderSummary")} defaultOpen={false}>
          <div>
            {order.items.map((item, index) => {
              const product = getProduct(item.productId);
              const showImage = product ? hasProductImage(product.imageUrl) : false;
              return (
                <div key={`${item.productId}-${index}`} className="cuer-summary-item">
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <div className={`cuer-cart-thumb ${showImage ? "" : "cuer-image-placeholder"}`}>
                      {showImage && product ? (
                        <img
                          src={resolvePublicProductImageUrl(item.productId, product.imageUrl)}
                          alt=""
                        />
                      ) : null}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 className="cuer-display" style={{ margin: 0, fontSize: 20, color: "var(--cuer-red)" }}>
                        {item.productName}
                      </h3>
                      <p className="cuer-muted" style={{ margin: "6px 0 0" }}>
                        {formatVariantSummary(
                          item.variants,
                          item.quantity,
                          t("storefront.quantity"),
                        )}
                      </p>
                    </div>
                    <p className="cuer-display" style={{ margin: 0 }}>
                      {formatMoney(item.lineTotal, locale)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <hr className="cuer-dash" />

          <div style={{ display: "grid", gap: 10 }}>
            <div className="cuer-total-row">
              <span>{t("payment.subtotal")}</span>
              <span>{formatMoney(subtotal, locale)}</span>
            </div>
            <div className="cuer-total-row">
              <span>{isPickup ? t("payment.pickupDetails") : t("payment.shipping")}</span>
              {shippingCost > 0 ? (
                <span>{formatMoney(shippingCost, locale)}</span>
              ) : (
                <span>{t("payment.shippingFree")}</span>
              )}
            </div>
            <div className="cuer-total-row">
              <span className="cuer-display">{t("payment.totalAmount")}</span>
              <span className="cuer-display cuer-total-lg">{formatMoney(order.total, locale)}</span>
            </div>
          </div>

          <div>
            <p className="cuer-label" style={{ margin: 0 }}>
              {isPickup ? t("payment.pickupDetails") : t("payment.shippingAddress")}
            </p>
            <p style={{ margin: "8px 0 0" }}>
              {order.buyerName}
              {isPickup ? (
                <>
                  <br />
                  {t("payment.pickupValue")}
                </>
              ) : (
                <>
                  <br />
                  {order.shipping.address}
                  <br />
                  {order.shipping.city}, {order.shipping.postalCode}
                </>
              )}
            </p>
          </div>
        </CollapsibleCard>

        <Link to="/" className="cuer-btn cuer-btn-primary cuer-label" style={{ marginTop: 20 }}>
          <ArrowLeft size={16} weight="bold" aria-hidden />
          {t("payment.returnToShop")}
        </Link>
      </main>

      <StorefrontFooter />
    </div>
  );
}
