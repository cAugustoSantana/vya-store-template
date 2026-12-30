import { useTranslation } from "react-i18next";
import { X } from "@phosphor-icons/react";
import { SIZE_GUIDE_ROWS } from "@/lib/variantSwatches";

type Props = {
  open: boolean;
  onClose: () => void;
  selectedSizeKey?: string;
};

export function SizeGuideDialog({ open, onClose, selectedSizeKey }: Props) {
  const { t } = useTranslation();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="presentation">
      <button
        type="button"
        className="cuer-cart-overlay"
        aria-label={t("cart.close")}
        onClick={onClose}
      />
      <div
        className="cuer-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="size-guide-title"
      >
        <div className="cuer-panel-head" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <h2 id="size-guide-title" className="cuer-display" style={{ margin: 0, fontSize: 28 }}>
            {t("productDetail.detailedSizeGuide")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="cuer-icon-btn"
            style={{ color: "var(--cuer-blush)" }}
            aria-label={t("cart.close")}
          >
            <X size={18} weight="bold" aria-hidden />
          </button>
        </div>
        <div className="overflow-y-auto">
          <table>
            <thead>
              <tr>
                <th className="cuer-label">{t("productDetail.sizeColumn")}</th>
                <th className="cuer-label">{t("productDetail.chestColumn")}</th>
                <th className="cuer-label">{t("productDetail.lengthColumn")}</th>
                <th className="cuer-label">{t("productDetail.sleeveColumn")}</th>
              </tr>
            </thead>
            <tbody>
              {SIZE_GUIDE_ROWS.map((row) => {
                const isSelected = selectedSizeKey?.toLowerCase() === row.size.toLowerCase();
                return (
                  <tr key={row.size}>
                    <td className="cuer-display" style={{ color: isSelected ? "var(--cuer-red)" : "var(--cuer-ink)" }}>
                      {row.size}
                    </td>
                    <td>{row.chest}</td>
                    <td>{row.length}</td>
                    <td>{row.sleeve}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
