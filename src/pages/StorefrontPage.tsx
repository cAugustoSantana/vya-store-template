import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "@phosphor-icons/react";
import { useProducts } from "@/context/ProductsContext";
import { useCart } from "@/context/CartContext";
import { useStoreConfig } from "@/context/StoreSettingsContext";
import type { Locale } from "@shared/types";
import { toAbsoluteUrl } from "@shared/socialMeta";
import { ProductCard } from "@/components/ProductCard";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { CartDrawer } from "@/components/CartDrawer";
import { PendingOrderBanner } from "@/components/PendingOrderBanner";
import { CuerAsterisk } from "@/components/CuerAsterisk";
import { CuerMarquee } from "@/components/CuerMarquee";
import { buildPageOrigin, usePageMeta } from "@/hooks/usePageMeta";
import { getLocalized } from "@/lib/localized";
import { resolvePublicLogoUrl } from "@/lib/logoUrl";
import { resolvePublicProductImageUrl } from "@/lib/imageUrl";
import { formatMoney } from "@/lib/format";
import { productStock } from "@/lib/inventory";
import { hasProductImage } from "@/lib/cuerProductImage";

export function StorefrontPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const settings = useStoreConfig();
  const { products, loading, error } = useProducts();
  const { isDrawerOpen } = useCart();

  const featured = products.find((product) => productStock(product) > 0);
  const featuredHasImage = featured ? hasProductImage(featured.imageUrl) : false;

  const pageMeta = useMemo(() => {
    const origin = buildPageOrigin();
    const logoPath = resolvePublicLogoUrl(settings.logoUrl);
    return {
      title: getLocalized(settings.storeName, locale),
      description: getLocalized(settings.description, locale),
      url: `${origin}/`,
      image: settings.logoUrl.trim() ? toAbsoluteUrl(origin, logoPath) : undefined,
      type: "website" as const,
      siteName: getLocalized(settings.storeName, locale),
    };
  }, [settings, locale]);

  usePageMeta(pageMeta);

  return (
    <div className="cuer-page">
      <StorefrontHeader />
      <PendingOrderBanner />

      <div
        className="cuer-main"
        style={isDrawerOpen ? { pointerEvents: "none", opacity: 0.4 } : undefined}
      >
        {featured ? (
          <section className="cuer-featured">
            <CuerAsterisk className="cuer-asterisk-hero" />
            <div className="cuer-container cuer-featured-grid">
              <div className="cuer-featured-copy">
                <p className="cuer-script">{t("storefront.featuredAccent")}</p>
                <h1 className="cuer-featured-title cuer-display">{featured.name}</h1>
                <p className="cuer-featured-desc">{featured.description}</p>
                <div className="cuer-featured-actions">
                  <Link
                    to={`/products/${featured.id}`}
                    className="cuer-btn cuer-btn-primary cuer-label"
                  >
                    {t("storefront.viewPiece")}
                    <ArrowRight size={18} weight="bold" aria-hidden />
                  </Link>
                  <p className="cuer-featured-price cuer-display">
                    {formatMoney(featured.price, locale)}
                  </p>
                </div>
              </div>
              <div className="cuer-featured-media">
                <div
                  className={`cuer-image-well cuer-featured-frame ${
                    featuredHasImage ? "" : "cuer-image-placeholder"
                  }`}
                >
                  {featuredHasImage ? (
                    <img
                      src={resolvePublicProductImageUrl(featured.id, featured.imageUrl)}
                      alt={featured.name}
                      loading="eager"
                    />
                  ) : null}
                </div>
              </div>
            </div>
          </section>
        ) : (
          <div className="cuer-container" style={{ paddingTop: 28 }}>
            <h1 className="cuer-section-title cuer-display">{t("storefront.catalogHeading")}</h1>
          </div>
        )}

        <CuerMarquee />

        <section className="cuer-catalog">
          <div className="cuer-container">
            <p className="cuer-script">{t("storefront.collectionAccent")}</p>
            {featured ? (
              <h2 className="cuer-section-title cuer-display">{t("storefront.catalogHeading")}</h2>
            ) : null}

            {loading ? (
              <div className="cuer-product-grid" aria-busy="true" aria-live="polite">
                <p className="cuer-sr-only">{t("common.loading")}</p>
                {Array.from({ length: 6 }, (_, index) => (
                  <div key={index} className="cuer-skeleton cuer-skeleton-hero" />
                ))}
              </div>
            ) : null}
            {error ? (
              <div className="cuer-empty">
                <CuerAsterisk className="cuer-empty-mark" />
                <p>{error}</p>
              </div>
            ) : null}

            {!loading && !error ? (
              <div className="cuer-product-grid">
                {products.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    locale={locale}
                    imageLoading={index < 2 ? "eager" : "lazy"}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </section>
      </div>

      <StorefrontFooter />
      <CartDrawer />
    </div>
  );
}
