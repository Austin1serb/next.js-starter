import { cn } from "@/lib/utils"

const palette = [
  { token: "background", style: "bg-background text-foreground" },
  { token: "surface", style: "bg-surface text-surface-foreground" },
  { token: "muted", style: "bg-muted text-muted-foreground" },
  { token: "inverse", style: "bg-inverse text-inverse-foreground" },
  { token: "border", style: "bg-border text-foreground" },
  { token: "primary", style: "bg-primary text-primary-foreground" },
  { token: "secondary", style: "bg-secondary text-secondary-foreground" },
  { token: "accent", style: "bg-accent text-accent-foreground" },
  { token: "success", style: "bg-success text-success-foreground" },
  { token: "warning", style: "bg-warning text-warning-foreground" },
  { token: "danger", style: "bg-danger text-danger-foreground" },
]

const typeSamples = [
  { name: "Hero", style: "font-display text-hero" },
  { name: "Title", style: "font-display text-title" },
  { name: "Subtitle", style: "font-display text-subtitle" },
  { name: "Lead", style: "text-lead" },
  { name: "Body", style: "text-body" },
  { name: "Body small", style: "text-body-sm" },
  { name: "Caption", style: "text-caption" },
]

export function ColorPalette() {
  return (
    <ul className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-4 lg:grid-cols-6">
      {palette.map(({ token, style }) => (
        <li key={token}>
          <div
            className={cn(
              "border-border font-display text-title flex h-24 items-center justify-center rounded-lg border",
              style
            )}
            aria-hidden="true"
          >
            Aa
          </div>
          <p className="text-caption text-muted-foreground mt-2 font-mono">{token}</p>
        </li>
      ))}
    </ul>
  )
}

export function TypeScale() {
  return (
    <dl className="mt-8">
      {typeSamples.map(({ name, style }) => (
        <div
          key={name}
          className="border-border grid items-center gap-2 border-t py-5 md:grid-cols-[12rem_1fr] md:gap-10"
        >
          <dt className="text-body-sm">
            {name}
            <code className="text-caption text-muted-foreground mt-1 block font-mono">{style}</code>
          </dt>
          <dd className={cn("min-w-0", style)}>Aa Bb Cc 0123</dd>
        </div>
      ))}
    </dl>
  )
}
