import { useId, useState, type ReactNode } from "react";
import { CaretDown } from "@phosphor-icons/react";

type Props = {
  title: string;
  icon?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
  className?: string;
  printHidden?: boolean;
};

export function CollapsibleCard({
  title,
  icon,
  defaultOpen = false,
  children,
  className = "",
  printHidden = false,
}: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <section
      className={`cuer-panel ${printHidden ? "print:hidden" : ""} ${className}`}
    >
      <button
        type="button"
        className="cuer-panel-head"
        style={{
          display: "flex",
          width: "100%",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          border: 0,
          cursor: "pointer",
          textAlign: "left",
        }}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span style={{ display: "flex", minWidth: 0, alignItems: "center", gap: 8 }}>
          {icon}
          <span className="cuer-label">{title}</span>
        </span>
        <CaretDown
          size={18}
          weight="bold"
          style={{ transform: open ? "rotate(180deg)" : undefined }}
          aria-hidden
        />
      </button>

      {open ? (
        <div id={panelId} className="cuer-panel-body">
          {children}
        </div>
      ) : null}
    </section>
  );
}
