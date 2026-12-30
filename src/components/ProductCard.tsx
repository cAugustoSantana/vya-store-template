import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "@phosphor-icons/react";
import type { Product } from "@shared/product.types";
import type { Locale } from "@shared/types";
import { resolvePublicProductImageUrl } from "@/lib/imageUrl";
import { formatMoney } from "@/lib/format";
import { productStock } from "@/lib/inventory";
import { hasProductImage } from "@/lib/cuerProductImage";

type Props = {
  product: Product;
  locale: Locale;
  imageLoading?: "eager" | "lazy";
};

export function ProductCard({ product, locale, imageLoading = "lazy" }: Props) {
  const { t } = useTranslation();
  const name = product.name;
  const outOfStock = productStock(product) <= 0;
  const showImage = hasProductImage(product.imageUrl);

  return (
    <Link to={`/products/${product.id}`} className="cuer-card">
      <div className={`cuer-image-well cuer-card-media ${showImage ? "" : "cuer-image-placeholder"}`}>
        {outOfStock ? (
          <span className="cuer-soldout cuer-label">{t("storefront.outOfStock")}</span>
        ) : null}
        {showImage ? (
          <img
            src={resolvePublicProductImageUrl(product.id, product.imageUrl)}
            alt=""
            loading={imageLoading}
          />
        ) : null}
      </div>
      <div className="cuer-card-body">
        <h2 className="cuer-card-title cuer-display">{name}</h2>
        <hr className="cuer-card-rule" />
        <div className="cuer-card-row">
          <p className="cuer-card-price cuer-display">{formatMoney(product.price, locale)}</p>
          <span className="cuer-card-cta cuer-label">{t("storefront.view")}</span>
          <span className="cuer-card-arrow" aria-hidden="true">
            <ArrowRight size={18} weight="bold" />
          </span>
        </div>
      </div>
    </Link>
  );
}
