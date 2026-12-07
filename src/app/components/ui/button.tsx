import { ArrowRight, ArrowUpRight } from "@react-zero-ui/icon-sprite"
import Link from "next/link"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

const variants = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/90",
  accent: "bg-accent text-accent-foreground hover:bg-accent/90",
  ghost: "text-foreground hover:bg-muted",
}

type ButtonStyleProps = {
  variant?: keyof typeof variants
  size?: "sm" | "md"
  className?: string
}

type ButtonIconProps = { icon?: boolean | typeof ArrowRight }

export function buttonClassName({ variant = "primary", size = "md", className }: ButtonStyleProps) {
  return cn(
    "text-body-sm focus-visible:outline-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:shrink-0",
    size === "sm" ? "min-h-10 px-4 py-2" : "min-h-11 px-5 py-2.5",
    variants[variant],
    className
  )
}

function ButtonIcon({ icon }: ButtonIconProps) {
  const Icon = icon === true ? ArrowRight : icon
  return Icon ? <Icon size={16} aria-hidden="true" /> : null
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  icon,
  children,
  ...props
}: ComponentProps<"button"> & ButtonStyleProps & ButtonIconProps) {
  return (
    <button type={type} className={buttonClassName({ variant, size, className })} {...props}>
      {children}
      <ButtonIcon icon={icon} />
    </button>
  )
}

export function ButtonLink({
  variant,
  size,
  className,
  icon,
  children,
  ...props
}: ComponentProps<typeof Link> & ButtonStyleProps & ButtonIconProps) {
  return (
    <Link className={buttonClassName({ variant, size, className })} {...props}>
      {children}
      <ButtonIcon icon={icon} />
    </Link>
  )
}

export function TextLink({
  children,
  className,
  icon: Icon = ArrowUpRight,
  ...props
}: ComponentProps<typeof Link> & { icon?: typeof ArrowUpRight | null }) {
  return (
    <Link
      className={cn(
        "text-primary hover:text-primary/90 focus-visible:outline-primary inline-flex items-center gap-1.5 underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
        className
      )}
      {...props}
    >
      {children}
      {Icon && <Icon size={16} aria-hidden="true" className="shrink-0" />}
    </Link>
  )
}
