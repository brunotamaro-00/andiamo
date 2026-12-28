import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

const variantClasses: Record<Variant, string> = {
  primary: [
    "bg-brick text-surface hover:bg-brick-hover active:bg-brick-press",
    "font-display uppercase tracking-wide hard-shadow-ink",
    "active:translate-x-[1.5px] active:translate-y-[1.5px] active:shadow-none",
    "motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0",
  ].join(" "),
  secondary: "font-semibold bg-surface-2 text-ink hover:bg-border",
  ghost: "font-semibold text-ink-2 hover:text-ink hover:bg-surface-2",
  danger: "font-semibold bg-danger-bg text-danger hover:bg-danger/15",
};

/* `sm` still keeps the 44px touch target. */
const sizeClasses: Record<Size, string> = {
  sm: "min-h-[44px] py-1.5 px-4 text-sm",
  md: "min-h-[50px] py-2 px-5 text-title",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  /** Shows a spinner and disables the button while a mutation is in flight. */
  loading?: boolean;
}

type ButtonAsButton = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
/** With `href` the same visual renders as an `<a>` — CTA links (demo, external)
 *  stop re-typing the sticker classes by hand. `loading` doesn't apply. */
type ButtonAsLink = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

type ButtonProps = ButtonAsButton | ButtonAsLink;

function composedClassName(
  variant: Variant,
  size: Size,
  className: string | undefined,
) {
  return [
    "inline-flex items-center justify-center gap-1.5 rounded-full transition-all duration-150",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick/50",
    "focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
    "disabled:opacity-50 disabled:cursor-not-allowed",
    variantClasses[variant],
    sizeClasses[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  className,
  children,
  ...props
}: ButtonProps) {
  if (props.href !== undefined) {
    return (
      <a {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)} className={composedClassName(variant, size, className)}>
        {children}
      </a>
    );
  }
  const { disabled, ...rest } = props as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={composedClassName(variant, size, className)}
    >
      {loading && <Loader2 size={14} className="animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}
