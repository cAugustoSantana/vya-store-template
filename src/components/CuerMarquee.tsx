import { useTranslation } from "react-i18next";
import { CuerAsterisk } from "@/components/CuerAsterisk";

const REPEAT = 8;

export function CuerMarquee() {
  const { t } = useTranslation();
  const phrases = [
    t("storefront.marqueeBrand"),
    t("storefront.marqueeSlogan"),
    t("storefront.marqueeGoods"),
  ];

  const items = Array.from({ length: REPEAT }, (_, repeatIndex) =>
    phrases.map((phrase) => (
      <span className="cuer-marquee-item" key={`${repeatIndex}-${phrase}`}>
        <span>{phrase}</span>
        <CuerAsterisk className="cuer-asterisk" />
      </span>
    )),
  );

  return (
    <div className="cuer-marquee" aria-hidden="true">
      <div className="cuer-marquee-track">
        <div className="cuer-marquee-group cuer-display">{items}</div>
        <div className="cuer-marquee-group cuer-display">{items}</div>
      </div>
    </div>
  );
}
