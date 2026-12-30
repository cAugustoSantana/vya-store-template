type Props = {
  className?: string;
  title?: string;
};

export function CuerAsterisk({ className, title }: Props) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    >
      {title ? <title>{title}</title> : null}
      <path d="M32 2.5 38.2 24 60.5 20.2 43.8 32 60.5 43.8 38.2 40 32 61.5 25.8 40 3.5 43.8 20.2 32 3.5 20.2 25.8 24Z" />
    </svg>
  );
}
