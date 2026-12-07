import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const tones = {
  default: "bg-background text-foreground",
  surface: "bg-surface text-surface-foreground",
  muted: "bg-muted text-foreground",
}

type SectionDividerData = { label: string; index: number; total: number }

/** Page-owned numbering; the divider owns the presentation. */
function SectionDivider({ label, index, total }: SectionDividerData) {
  return (
    <div className="border-border border-b">
      <div
        aria-hidden="true"
        className="site-container text-caption text-muted-foreground flex min-h-14 items-center gap-4 py-4 font-mono uppercase"
      >
        <span className="border-accent border-l-2 pl-3">
          <span className="text-accent">{String(index).padStart(2, "0")}</span>
          {" / "}
          {String(total).padStart(2, "0")}
        </span>
        <span>{label}</span>
      </div>
    </div>
  )
}

export function Section({
  tone = "default",
  divider,
  className,
  contentClassName,
  children,
  ...props
}: ComponentProps<"section"> & {
  tone?: keyof typeof tones
  divider?: SectionDividerData
  contentClassName?: string
}) {
  return (
    <section className={cn("border-border border-b", tones[tone], className)} {...props}>
      {divider && <SectionDivider {...divider} />}
      <div className={cn("site-container py-12 sm:py-16", contentClassName)}>{children}</div>
    </section>
  )
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  className,
}: {
  id?: string
  eyebrow?: string
  title: ReactNode
  description?: string
  className?: string
}) {
  return (
    <div className={cn("max-w-xl", className)}>
      {eyebrow && <p className="text-caption text-accent mb-3 font-mono uppercase">{eyebrow}</p>}
      <h2 id={id} className="font-display text-title text-balance">
        {title}
      </h2>
      {description && (
        <p className="text-body text-muted-foreground mt-4 text-pretty">{description}</p>
      )}
    </div>
  )
}
