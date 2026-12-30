import { WarningCircle } from "@phosphor-icons/react";

export function CuerFieldError({ message }: { message: string }) {
  return (
    <p className="cuer-error" role="alert">
      <WarningCircle size={18} weight="fill" aria-hidden />
      <span>{message}</span>
    </p>
  );
}
