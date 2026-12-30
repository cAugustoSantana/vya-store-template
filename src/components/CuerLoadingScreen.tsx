import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";

export function CuerLoadingScreen({ label }: { label: string }) {
  return (
    <div className="cuer-page">
      <StorefrontHeader />
      <main className="cuer-container cuer-detail" aria-busy="true" aria-live="polite">
        <p className="cuer-sr-only">{label}</p>
        <div className="cuer-detail-grid">
          <div className="cuer-skeleton cuer-skeleton-hero" />
          <div>
            <div className="cuer-skeleton cuer-skeleton-line" />
            <div className="cuer-skeleton cuer-skeleton-line" />
            <div className="cuer-skeleton cuer-skeleton-line" />
          </div>
        </div>
      </main>
      <StorefrontFooter />
    </div>
  );
}
