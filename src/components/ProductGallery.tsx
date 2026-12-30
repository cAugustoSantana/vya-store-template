import { useEffect, useState } from "react";
import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@shared/imageUrl";
import { resolvePublicProductImageUrl } from "@/lib/imageUrl";
import { hasProductImage } from "@/lib/cuerProductImage";

type Props = {
  productId: string;
  imageUrls: string[];
  alt: string;
  zoomLabel: string;
  closeLabel: string;
  previousLabel: string;
  nextLabel: string;
  frameClass?: string;
};

export function ProductGallery({
  productId,
  imageUrls,
  alt,
  zoomLabel,
  closeLabel,
  previousLabel,
  nextLabel,
  frameClass = "cuer-image-well cuer-detail-frame",
}: Props) {
  const images = imageUrls.length > 0 ? imageUrls : [PRODUCT_IMAGE_PLACEHOLDER];
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const activeIndex = Math.min(index, images.length - 1);
  const activeUrl = images[activeIndex] ?? PRODUCT_IMAGE_PLACEHOLDER;
  const imageSrc = resolvePublicProductImageUrl(
    productId,
    activeUrl,
    undefined,
    activeIndex,
  );
  const hasMany = images.length > 1;
  const showImage = hasProductImage(activeUrl);

  const showPrevious = () => setIndex((current) => Math.max(current - 1, 0));
  const showNext = () => setIndex((current) => Math.min(current + 1, images.length - 1));

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxOpen(false);
      if (event.key === "ArrowLeft") setIndex((current) => Math.max(current - 1, 0));
      if (event.key === "ArrowRight") {
        setIndex((current) => Math.min(current + 1, images.length - 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, images.length]);

  useEffect(() => {
    document.body.style.overflow = lightboxOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [lightboxOpen]);

  return (
    <div>
      <div className="relative">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className={`cuer-gallery-btn ${frameClass} ${showImage ? "" : "cuer-image-placeholder"}`}
          aria-label={zoomLabel}
        >
          {showImage ? <img src={imageSrc} alt={alt} /> : null}
        </button>
        {hasMany ? (
          <>
            <button
              type="button"
              className="cuer-gallery-nav cuer-gallery-prev"
              aria-label={previousLabel}
              disabled={activeIndex === 0}
              onClick={showPrevious}
            >
              <CaretLeft size={18} weight="bold" aria-hidden />
            </button>
            <button
              type="button"
              className="cuer-gallery-nav cuer-gallery-next"
              aria-label={nextLabel}
              disabled={activeIndex === images.length - 1}
              onClick={showNext}
            >
              <CaretRight size={18} weight="bold" aria-hidden />
            </button>
          </>
        ) : null}
      </div>

      {hasMany ? (
        <div className="cuer-thumbs">
          {images.map((url, imageIndex) => {
            const thumbSrc = resolvePublicProductImageUrl(productId, url, undefined, imageIndex);
            const selected = imageIndex === activeIndex;
            return (
              <button
                key={`${url}-${imageIndex}`}
                type="button"
                aria-label={`${alt} ${imageIndex + 1}`}
                aria-current={selected ? "true" : undefined}
                onClick={() => setIndex(imageIndex)}
                className="cuer-thumb"
              >
                {hasProductImage(url) ? <img src={thumbSrc} alt="" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {lightboxOpen ? (
        <div
          className="cuer-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            className="cuer-lightbox-close"
            aria-label={closeLabel}
            onClick={() => setLightboxOpen(false)}
          >
            <X size={22} weight="bold" aria-hidden />
          </button>
          {hasMany ? (
            <>
              <button
                type="button"
                className="cuer-gallery-nav cuer-gallery-prev"
                aria-label={previousLabel}
                disabled={activeIndex === 0}
                onClick={(event) => {
                  event.stopPropagation();
                  showPrevious();
                }}
              >
                <CaretLeft size={18} weight="bold" aria-hidden />
              </button>
              <button
                type="button"
                className="cuer-gallery-nav cuer-gallery-next"
                aria-label={nextLabel}
                disabled={activeIndex === images.length - 1}
                onClick={(event) => {
                  event.stopPropagation();
                  showNext();
                }}
              >
                <CaretRight size={18} weight="bold" aria-hidden />
              </button>
            </>
          ) : null}
          {showImage ? (
            <img
              src={imageSrc}
              alt={alt}
              onClick={(event) => event.stopPropagation()}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
