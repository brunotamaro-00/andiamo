type Variant =
  | "default"
  | "warning"
  | "special"
  | "muted"
  | "success"
  | "active"
  | "danger";

const variantClasses: Record<Variant, string> = {
  default:  "bg-surface-2 text-ink-2",
  warning:  "bg-warning-bg text-warning",
  special:  "bg-special-bg text-special",
  muted:    "bg-surface-2 text-ink-3",
  success:  "bg-success-bg text-success",
  active:   "bg-brick-bg text-brick-ink",
  danger:   "bg-danger-bg text-danger",
};

interface BadgeProps {
  variant?: Variant;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = "default", children, className }: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center text-caption font-semibold rounded-full px-2 py-0.5",
        variantClasses[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </span>
  );
}
