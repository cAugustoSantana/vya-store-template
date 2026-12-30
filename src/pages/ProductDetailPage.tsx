import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Minus, Plus } from "@phosphor-icons/react";
import { useProducts } from "@/context/ProductsContext";
import { useCart } from "@/context/CartContext";
import { useStoreConfig } from "@/context/StoreSettingsContext";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { CartDrawer } from "@/components/CartDrawer";
import { SizeGuideDialog } from "@/components/SizeGuideDialog";
import { ProductGallery } from "@/components/ProductGallery";
import { CuerLoadingScreen } from "@/components/CuerLoadingScreen";
import { CuerMessageScreen } from "@/components/CuerMessageScreen";
import { buildPageOrigin, usePageMeta } from "@/hooks/usePageMeta";
import { getLocalized } from "@/lib/localized";
import { resolvePublicProductImageUrl } from "@/lib/imageUrl";
import { formatMoney } from "@/lib/format";
import { maxPurchasableQuantity, productStock } from "@/lib/inventory";
import { resolveProductLinePrice, variantStock } from "@shared/productVariants";
import { isOptionValueAvailable } from "@/lib/variantAvailability";
import { toAbsoluteUrl } from "@shared/socialMeta";
import {
  colorSwatchClass,
  defaultVariants,
  isColorVariant,
  isSizeVariant,
} from "@/lib/variantSwatches";
import type { Locale } from "@shared/types";

export function ProductDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const { getProduct, loading } = useProducts();
  const { addLine, isDrawerOpen, lines } = useCart();
  const settings = useStoreConfig();
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const product = productId ? getProduct(productId) : undefined;

  const pageMeta = useMemo(() => {
    if (!product) return null;
    const origin = buildPageOrigin();
    const imagePath = resolvePublicProductImageUrl(product.id, product.imageUrl);
    return {
      title: product.name,
      description: product.name,
      url: `${origin}/products/${encodeURIComponent(product.id)}`,
      image: product.imageUrl.trim() ? toAbsoluteUrl(origin, imagePath) : undefined,
      type: "product" as const,
      siteName: getLocalized(settings.storeName, locale),
    };
  }, [product, settings.storeName, locale]);

  usePageMeta(pageMeta);

  const variantKeys = useMemo(
    () => (product ? Object.keys(product.variantOptions) : []),
    [product],
  );

  const [variants, setVariants] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!product) return;
    setVariants(defaultVariants(product.variantOptions));
    setQuantity(1);
  }, [product]);

  const resolvedVariants = useMemo(() => {
    if (!product) return variants;
    const next = { ...variants };
    for (const key of variantKeys) {
      if (!next[key]) {
        const values = Object.keys(product.variantOptions[key].values);
        if (values[0]) next[key] = values[0];
      }
    }
    return next;
  }, [product, variantKeys, variants]);

  const allSelected = variantKeys.every((k) => resolvedVariants[k]);
  const selectedStock = product
    ? variantKeys.length > 0
      ? variantStock(product, resolvedVariants)
      : productStock(product)
    : 0;
  const inStock = selectedStock > 0;
  const maxQty = product ? maxPurchasableQuantity(product, lines, resolvedVariants) : 0;
  const displayPrice = product ? resolveProductLinePrice(product, resolvedVariants) : 0;

  useEffect(() => {
    if (!product) return;
    setQuantity((current) => Math.min(current, Math.max(1, maxQty)));
  }, [product, maxQty]);

  const selectedColorLabel = useMemo(() => {
    if (!product) return "";
    const colorKey = variantKeys.find(isColorVariant);
    if (!colorKey) return "";
    const valueKey = resolvedVariants[colorKey];
    const value = product.variantOptions[colorKey]?.values[valueKey];
    return value ? getLocalized(value, locale) : valueKey;
  }, [product, variantKeys, resolvedVariants, locale]);

  const selectedSizeKey = useMemo(() => {
    if (!product) return undefined;
    const sizeKey = variantKeys.find(isSizeVariant);
    return sizeKey ? resolvedVariants[sizeKey] : undefined;
  }, [product, variantKeys, resolvedVariants]);

  if (loading) {
    return <CuerLoadingScreen label={t("common.loading")} />;
  }

  if (!product) {
    return (
      <CuerMessageScreen
        title={t("productDetail.notFound")}
        actionLabel={t("productDetail.backToCatalog")}
      />
    );
  }

  const name = product.name;
  const description = product.description;

  const handleAdd = () => {
    if (!allSelected || quantity < 1 || !inStock || maxQty <= 0) return;
    addLine({
      productId: product.id,
      variants: { ...resolvedVariants },
      quantity: Math.min(quantity, maxQty),
    });
  };

  const decrementQty = () => setQuantity((q) => Math.max(1, q - 1));
  const incrementQty = () => setQuantity((q) => Math.min(maxQty, q + 1));

  return (
    <div className="cuer-page">
      <StorefrontHeader />

      <main
        className="cuer-main cuer-container cuer-detail"
        style={isDrawerOpen ? { pointerEvents: "none", opacity: 0.4 } : undefined}
      >
        <Link to="/" className="cuer-back cuer-label">
          <ArrowLeft size={18} weight="bold" aria-hidden />
          {t("productDetail.backToCatalog")}
        </Link>

        <div className="cuer-detail-grid">
          <ProductGallery
            productId={product.id}
            imageUrls={product.imageUrls?.length ? product.imageUrls : [product.imageUrl]}
            alt={name}
            zoomLabel={t("productDetail.viewFullImage")}
            closeLabel={t("cart.close")}
            previousLabel={t("productDetail.previousImage")}
            nextLabel={t("productDetail.nextImage")}
          />

          <section className="cuer-panel">
            <div className="cuer-panel-head">
              <p className="cuer-label" style={{ margin: 0 }}>
                {t("productDetail.yourPiece")}
              </p>
            </div>
            <div className="cuer-panel-body">
              <h1 className="cuer-detail-title cuer-display">{name}</h1>
              <p className="cuer-detail-price cuer-display">{formatMoney(displayPrice, locale)}</p>
              {description ? <p className="cuer-detail-desc">{description}</p> : null}

              {variantKeys.map((key) => {
                const group = product.variantOptions[key];
                const label = getLocalized(group.label, locale);

                if (isColorVariant(key)) {
                  return (
                    <div key={key}>
                      <hr className="cuer-dash" />
                      <div style={{ paddingTop: 16 }}>
                        <span className="cuer-variant-label cuer-label">
                          {t("productDetail.selectColor")}
                        </span>
                        <div className="cuer-chip-row">
                          {Object.entries(group.values).map(([valueKey, valueLabel]) => {
                            const selected = resolvedVariants[key] === valueKey;
                            return (
                              <button
                                key={valueKey}
                                type="button"
                                aria-label={getLocalized(valueLabel, locale)}
                                aria-pressed={selected}
                                onClick={() =>
                                  setVariants((prev) => ({ ...prev, [key]: valueKey }))
                                }
                                className={`cuer-swatch ${colorSwatchClass(valueKey)}`}
                              />
                            );
                          })}
                        </div>
                        {selectedColorLabel ? (
                          <p className="cuer-muted" style={{ margin: "8px 0 0" }}>
                            {selectedColorLabel}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  );
                }

                if (isSizeVariant(key)) {
                  return (
                    <div key={key}>
                      <hr className="cuer-dash" />
                      <div style={{ paddingTop: 16 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 12,
                            marginBottom: 8,
                          }}
                        >
                          <span className="cuer-variant-label cuer-label" style={{ marginBottom: 0 }}>
                            {t("productDetail.selectSize")}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSizeGuideOpen(true)}
                            className="cuer-text-link"
                          >
                            {t("productDetail.sizeGuide")}
                          </button>
                        </div>
                        <div className="cuer-chip-row">
                          {Object.entries(group.values).map(([valueKey, valueLabel]) => {
                            const selected = resolvedVariants[key] === valueKey;
                            const available = isOptionValueAvailable(
                              product,
                              key,
                              valueKey,
                              resolvedVariants,
                            );
                            return (
                              <button
                                key={valueKey}
                                type="button"
                                className="cuer-chip cuer-label"
                                aria-pressed={selected}
                                disabled={!available}
                                onClick={() =>
                                  setVariants((prev) => ({ ...prev, [key]: valueKey }))
                                }
                              >
                                {getLocalized(valueLabel, locale)}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={key}>
                    <hr className="cuer-dash" />
                    <div className="cuer-field" style={{ paddingTop: 16 }}>
                      <label htmlFor={`variant-${key}`} className="cuer-label">
                        {label}
                      </label>
                      <select
                        id={`variant-${key}`}
                        className="cuer-select"
                        value={resolvedVariants[key] ?? ""}
                        onChange={(e) =>
                          setVariants((prev) => ({ ...prev, [key]: e.target.value }))
                        }
                      >
                        {Object.entries(group.values).map(([valueKey, valueLabel]) => (
                          <option key={valueKey} value={valueKey}>
                            {getLocalized(valueLabel, locale)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}

              <hr className="cuer-dash" />

              {inStock ? (
                <div className="cuer-qty-block">
                  <span className="cuer-label">{t("storefront.quantity")}</span>
                  <div className="cuer-qty">
                    <button
                      type="button"
                      className="cuer-qty-minus"
                      onClick={decrementQty}
                      disabled={quantity <= 1}
                      aria-label={t("productDetail.decreaseQty")}
                    >
                      <Minus size={16} weight="bold" aria-hidden />
                    </button>
                    <span className="cuer-display" aria-live="polite">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      className="cuer-qty-plus"
                      onClick={incrementQty}
                      disabled={quantity >= maxQty}
                      aria-label={t("productDetail.increaseQty")}
                    >
                      <Plus size={16} weight="bold" aria-hidden />
                    </button>
                  </div>
                </div>
              ) : (
                <span className="cuer-soldout cuer-label" style={{ position: "static" }}>
                  {t("productDetail.soldOut")}
                </span>
              )}

              <div className="cuer-detail-actions">
                <button
                  type="button"
                  className="cuer-btn cuer-btn-primary cuer-label"
                  disabled={!inStock || !allSelected || maxQty <= 0}
                  onClick={handleAdd}
                >
                  {t("storefront.addToOrder")}
                </button>
              </div>

              {inStock && maxQty > 0 ? (
                <p className="cuer-muted" style={{ margin: 0 }}>
                  {t("productDetail.unitsAvailable", { count: maxQty })}
                </p>
              ) : null}
            </div>
          </section>
        </div>
      </main>

      <SizeGuideDialog
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        selectedSizeKey={selectedSizeKey}
      />
      <StorefrontFooter />
      <CartDrawer />
    </div>
  );
}
