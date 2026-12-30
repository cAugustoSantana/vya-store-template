import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useStoreConfig } from "@/context/StoreSettingsContext";
import { recordProofMethod } from "@/lib/api";
import {
  buildPaymentProofWhatsAppMessage,
  buildStoreWhatsAppUrl,
} from "@/lib/whatsapp";

type Props = {
  displayId: string;
  buyerName: string;
  totalFormatted: string;
  locale: "es" | "en";
  disabled?: boolean;
  onSent?: () => void;
  buttonClassName?: string;
};

export function WhatsAppProofButton({
  displayId,
  buyerName,
  totalFormatted,
  locale,
  disabled,
  onSent,
  buttonClassName,
}: Props) {
  const { t } = useTranslation();
  const settings = useStoreConfig();
  const [loading, setLoading] = useState(false);

  const whatsappDigits = `${settings.contact.whatsappCountryCode}${settings.contact.whatsappNumber}`.replace(
    /\D/g,
    "",
  );

  const handleClick = async () => {
    if (disabled || loading) return;
    setLoading(true);
    try {
      await recordProofMethod(displayId, "whatsapp");
      const text = buildPaymentProofWhatsAppMessage({
        displayId,
        buyerName,
        totalFormatted,
        locale,
      });
      window.open(buildStoreWhatsAppUrl(text, whatsappDigits), "_blank", "noopener,noreferrer");
      onSent?.();
    } catch {
      // still open WhatsApp even if API fails
      const text = buildPaymentProofWhatsAppMessage({
        displayId,
        buyerName,
        totalFormatted,
        locale,
      });
      window.open(buildStoreWhatsAppUrl(text, whatsappDigits), "_blank", "noopener,noreferrer");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      className={buttonClassName ?? "cuer-btn cuer-btn-secondary cuer-label"}
      disabled={disabled || loading}
      onClick={() => void handleClick()}
    >
      {t("payment.whatsappProof")}
    </button>
  );
}
