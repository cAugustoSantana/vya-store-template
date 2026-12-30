import { useTranslation } from "react-i18next";
import { CuerMessageScreen } from "@/components/CuerMessageScreen";

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <CuerMessageScreen
      title={t("common.notFound")}
      actionLabel={t("common.continueShopping")}
    />
  );
}
