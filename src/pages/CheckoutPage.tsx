import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useProducts } from "@/context/ProductsContext";
import { useState, type FormEvent } from "react";
import type { FulfillmentMethod, Locale } from "@shared/types";
import { useCart } from "@/context/CartContext";
import { useActiveOrder } from "@/hooks/useActiveOrder";
import { postCheckout } from "@/lib/api";
import {
  CheckoutOrderSummaryDesktop,
  CheckoutOrderSummaryMobile,
} from "@/components/CheckoutOrderSummary";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { CuerAsterisk } from "@/components/CuerAsterisk";
import { CuerFieldError } from "@/components/CuerFieldError";
import type { CheckoutResponse } from "@/types/commerce";

type FormValues = {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  honeypot: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CheckoutPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const navigate = useNavigate();
  const { lines, total, clearCart } = useCart();
  const { getProduct } = useProducts();
  const { setActiveOrder } = useActiveOrder();

  const [values, setValues] = useState<FormValues>({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    postalCode: "",
    honeypot: "",
  });
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>("delivery");
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormValues, string>> = {};
    if (!values.name.trim()) next.name = t("validation.required");
    if (!values.phone.trim()) next.phone = t("validation.required");
    else if (values.phone.replace(/\D/g, "").length < 10) {
      next.phone = t("validation.phoneInvalid");
    }
    if (!values.email.trim()) next.email = t("validation.required");
    else if (!EMAIL_RE.test(values.email.trim())) {
      next.email = t("validation.emailInvalid");
    }
    if (fulfillment === "delivery") {
      if (!values.address.trim()) next.address = t("validation.required");
      if (!values.city.trim()) next.city = t("validation.required");
      if (!values.postalCode.trim()) next.postalCode = t("validation.required");
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const body = {
        locale,
        buyer: {
          name: values.name.trim(),
          phone: values.phone.trim(),
          email: values.email.trim(),
        },
        fulfillment,
        shipping:
          fulfillment === "pickup"
            ? { address: "", city: "", postalCode: "" }
            : {
                address: values.address.trim(),
                city: values.city.trim(),
                postalCode: values.postalCode.trim(),
              },
        honeypot: values.honeypot,
        items: lines.map((line) => ({
          productId: line.productId,
          variants: line.variants,
          quantity: line.quantity,
        })),
      };

      const result = (await postCheckout(body)) as CheckoutResponse;
      setActiveOrder(result.displayId);
      clearCart();
      navigate(`/order/payment/${result.displayId}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "error";
      if (message === "rate_limit") {
        setSubmitError(t("errors.rateLimit"));
      } else if (message === "insufficient_stock") {
        setSubmitError(t("errors.insufficientStock"));
      } else {
        setSubmitError(t("common.error"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (lines.length === 0) {
    return (
      <div className="cuer-page">
        <StorefrontHeader />
        <main className="cuer-empty">
          <CuerAsterisk className="cuer-empty-mark" />
          <h1 className="cuer-heading cuer-display">{t("checkout.title")}</h1>
          <p>{t("validation.cartEmpty")}</p>
          <Link to="/" className="cuer-btn cuer-btn-primary cuer-label">
            {t("common.continueShopping")}
          </Link>
        </main>
        <StorefrontFooter />
      </div>
    );
  }

  return (
    <div className="cuer-page">
      <StorefrontHeader />

      <main className="cuer-main cuer-container cuer-checkout">
        <Link to="/" className="cuer-back cuer-label">
          {t("common.continueShopping")}
        </Link>
        <p className="cuer-script">{t("checkout.orderAccent")}</p>
        <h1 className="cuer-heading cuer-display">{t("checkout.title")}</h1>
        <p className="cuer-muted">{t("checkout.subtitle")}</p>

        <CheckoutOrderSummaryMobile
          lines={lines}
          total={total}
          locale={locale}
          getProduct={getProduct}
          fulfillmentMethod={fulfillment}
        />

        <div className="cuer-checkout-grid">
          <section className="cuer-panel">
            <div className="cuer-panel-head">
              <h2 className="cuer-label" style={{ margin: 0 }}>
                {t("checkout.subtitle")}
              </h2>
            </div>
            <div className="cuer-panel-body">
              <form onSubmit={(e) => void handleSubmit(e)} noValidate className="cuer-form cuer-form-2">
                <div className="cuer-field">
                  <label htmlFor="checkout-name">{t("checkout.name")}</label>
                  <input
                    id="checkout-name"
                    type="text"
                    autoComplete="name"
                    className="cuer-input"
                    value={values.name}
                    onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
                  />
                  {errors.name ? <CuerFieldError message={errors.name} /> : null}
                </div>

                <div className="cuer-field">
                  <label htmlFor="checkout-phone">{t("checkout.phone")}</label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder={t("checkout.phonePlaceholder")}
                    className="cuer-input"
                    value={values.phone}
                    onChange={(e) => setValues((v) => ({ ...v, phone: e.target.value }))}
                  />
                  <p className="cuer-muted" style={{ margin: "6px 0 0" }}>
                    {t("checkout.phoneHint")}
                  </p>
                  {errors.phone ? <CuerFieldError message={errors.phone} /> : null}
                </div>

                <div className="cuer-field cuer-span-2">
                  <label htmlFor="checkout-email">{t("checkout.email")}</label>
                  <input
                    id="checkout-email"
                    type="email"
                    autoComplete="email"
                    className="cuer-input"
                    value={values.email}
                    onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
                  />
                  {errors.email ? <CuerFieldError message={errors.email} /> : null}
                </div>

                <fieldset className="cuer-field cuer-span-2" style={{ border: 0, padding: 0, margin: 0 }}>
                  <legend>{t("checkout.fulfillment")}</legend>
                  <div className="cuer-fulfill">
                    {(["delivery", "pickup"] as const).map((method) => {
                      const selected = fulfillment === method;
                      return (
                        <label key={method} className={selected ? "is-selected" : undefined}>
                          <input
                            type="radio"
                            name="checkout-fulfillment"
                            value={method}
                            checked={selected}
                            onChange={() => {
                              setFulfillment(method);
                              setErrors((prev) => ({
                                ...prev,
                                address: undefined,
                                city: undefined,
                                postalCode: undefined,
                              }));
                            }}
                            className="sr-only"
                          />
                          {t(`checkout.${method}`)}
                        </label>
                      );
                    })}
                  </div>
                  {fulfillment === "pickup" ? (
                    <p className="cuer-muted" style={{ margin: "8px 0 0" }}>
                      {t("checkout.pickupHint")}
                    </p>
                  ) : null}
                </fieldset>

                {fulfillment === "delivery" ? (
                  <>
                    <div className="cuer-field cuer-span-2">
                      <label htmlFor="checkout-address">{t("checkout.address")}</label>
                      <input
                        id="checkout-address"
                        type="text"
                        className="cuer-input"
                        value={values.address}
                        onChange={(e) => setValues((v) => ({ ...v, address: e.target.value }))}
                      />
                      {errors.address ? <CuerFieldError message={errors.address} /> : null}
                    </div>

                    <div className="cuer-field">
                      <label htmlFor="checkout-city">{t("checkout.city")}</label>
                      <input
                        id="checkout-city"
                        type="text"
                        className="cuer-input"
                        value={values.city}
                        onChange={(e) => setValues((v) => ({ ...v, city: e.target.value }))}
                      />
                      {errors.city ? <CuerFieldError message={errors.city} /> : null}
                    </div>
                    <div className="cuer-field">
                      <label htmlFor="checkout-postal">{t("checkout.postalCode")}</label>
                      <input
                        id="checkout-postal"
                        type="text"
                        className="cuer-input"
                        value={values.postalCode}
                        onChange={(e) => setValues((v) => ({ ...v, postalCode: e.target.value }))}
                      />
                      {errors.postalCode ? <CuerFieldError message={errors.postalCode} /> : null}
                    </div>
                  </>
                ) : null}

                <div className="hidden" aria-hidden="true">
                  <label htmlFor="checkout-website">Website</label>
                  <input
                    id="checkout-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.honeypot}
                    onChange={(e) => setValues((v) => ({ ...v, honeypot: e.target.value }))}
                  />
                </div>

                {submitError ? (
                  <div className="cuer-span-2">
                    <CuerFieldError message={submitError} />
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  aria-busy={submitting}
                  className="cuer-btn cuer-btn-primary cuer-label cuer-span-2"
                >
                  {t("checkout.submit")}
                </button>
              </form>
            </div>
          </section>

          <CheckoutOrderSummaryDesktop
            lines={lines}
            total={total}
            locale={locale}
            getProduct={getProduct}
            fulfillmentMethod={fulfillment}
          />
        </div>
      </main>

      <StorefrontFooter />
    </div>
  );
}
