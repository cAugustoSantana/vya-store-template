import { Link } from "react-router-dom";
import { CuerAsterisk } from "@/components/CuerAsterisk";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";

type Props = {
  title: string;
  actionLabel: string;
  actionTo?: string;
};

export function CuerMessageScreen({ title, actionLabel, actionTo = "/" }: Props) {
  return (
    <div className="cuer-page">
      <StorefrontHeader />
      <main className="cuer-empty">
        <CuerAsterisk className="cuer-empty-mark" />
        <h1 className="cuer-heading cuer-display">{title}</h1>
        <Link to={actionTo} className="cuer-btn cuer-btn-primary cuer-label">
          {actionLabel}
        </Link>
      </main>
      <StorefrontFooter />
    </div>
  );
}
