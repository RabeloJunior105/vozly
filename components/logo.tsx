import { cn } from "@/lib/utils";

/** Ícone do Vozly (conceito A — Onda). */
export function LogoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="Vozly"
    >
      <rect width="100" height="100" rx="25" fill="#2563EB" />
      <rect x="20" y="35" width="8.75" height="30" rx="4.4" fill="#fff" />
      <rect x="36.25" y="22.5" width="8.75" height="55" rx="4.4" fill="#fff" />
      <rect x="52.5" y="12.5" width="8.75" height="75" rx="4.4" fill="#93C5FD" />
      <rect x="68.75" y="22.5" width="8.75" height="55" rx="4.4" fill="#fff" />
      <rect x="85" y="35" width="8.75" height="30" rx="4.4" fill="#fff" />
    </svg>
  );
}

/** Logo completo: ícone + wordmark. */
export function Logo({
  className,
  iconClassName,
  textClassName,
}: {
  className?: string;
  iconClassName?: string;
  textClassName?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoIcon className={cn("size-9", iconClassName)} />
      <span
        className={cn(
          "text-foreground text-2xl font-extrabold tracking-tight",
          textClassName
        )}
      >
        voz<span className="text-primary">ly</span>
      </span>
    </span>
  );
}
