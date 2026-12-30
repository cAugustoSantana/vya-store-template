import { useTranslation } from "react-i18next";
import { useStoreConfig } from "@/context/StoreSettingsContext";
import { getLocalized } from "@/lib/localized";
import { hasCustomLogo, resolvePublicLogoUrl } from "@/lib/logoUrl";
import type { Locale } from "@shared/types";

type Props = {
  variant: "header" | "footer";
};

export function StoreLogo({ variant }: Props) {
  const { i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const settings = useStoreConfig();
  const logoSrc = resolvePublicLogoUrl(settings.logoUrl);
  const storeName = getLocalized(settings.storeName, locale);
  const showStoreName = !hasCustomLogo(settings.logoUrl);

  return (
    <>
      <img
        src={logoSrc}
        alt={storeName}
        className={`cuer-logo ${variant === "header" ? "cuer-logo-header" : "cuer-logo-footer"}`}
      />
      {showStoreName ? <span className="cuer-display">{storeName}</span> : null}
    </>
  );
}
