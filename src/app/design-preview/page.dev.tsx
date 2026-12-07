import { IconBriefcaseFilled } from "@react-zero-ui/icon-sprite"
import { notFound } from "next/navigation"
import { ButtonLink } from "@/app/components/ui/button"
import { Section, SectionHeading } from "@/app/components/ui/section"
import { SITE_NAP, SITE_SLUGS } from "@/config/site-config"
import { ControlsPreview } from "./controls-preview"
import { ColorPalette, TypeScale } from "./foundations-preview"

export const metadata = {
  title: "Design system",
  description: "Color palette, type scale, and shared UI components.",
  robots: { index: false, follow: false },
}

const navigation = [
  { id: "foundations", label: "Colors" },
  { id: "typography", label: "Typography" },
  { id: "components", label: "Controls" },
  { id: "composition", label: "Layout" },
]

export default function DesignPreviewPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound()
  }

  const total = navigation.length

  return (
    <>
      <a
        href="#preview"
        className="bg-primary text-primary-foreground fixed top-4 left-4 z-50 -translate-y-24 rounded-md px-5 py-3 focus:translate-y-0"
      >
        Skip to preview
      </a>
      <header className="border-border bg-background/95 relative z-30 border-b backdrop-blur-md md:sticky md:top-0">
        <div className="site-container flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
          <a href="#top" className="font-display text-subtitle">
            {SITE_NAP.name}
          </a>
          <nav aria-label="Design system" className="flex flex-wrap gap-x-6 gap-y-2">
            {navigation.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                className="text-body-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main id="preview" className="md:scroll-mt-20 md:[&>section]:scroll-mt-20" tabIndex={-1}>
        <Section id="top" aria-labelledby="design-system-title">
          <h1 id="design-system-title" className="font-display text-hero">
            Design system
          </h1>
        </Section>

        <Section
          id="foundations"
          divider={{ label: "Colors", index: 1, total }}
          tone="surface"
          aria-labelledby="foundations-title"
        >
          <SectionHeading id="foundations-title" title="Color palette" />
          <ColorPalette />
        </Section>

        <Section
          id="typography"
          divider={{ label: "Typography", index: 2, total }}
          aria-labelledby="typography-title"
        >
          <SectionHeading id="typography-title" title="Type scale" />
          <TypeScale />
        </Section>

        <Section
          id="components"
          divider={{ label: "Controls", index: 3, total }}
          tone="surface"
          aria-labelledby="components-title"
          contentClassName="grid gap-8 lg:grid-cols-[1fr_1.6fr]"
        >
          <SectionHeading id="components-title" title="Buttons and links" />
          <ControlsPreview />
        </Section>

        <Section
          id="composition"
          divider={{ label: "Layout", index: 4, total }}
          tone="muted"
          aria-labelledby="composition-title"
          contentClassName="grid items-center gap-8 md:grid-cols-2"
        >
          <SectionHeading
            id="composition-title"
            eyebrow="Services"
            title="Service spotlight"
            description="A section heading paired with a card and a call to action."
          />
          <article className="border-border bg-surface text-surface-foreground rounded-xl border p-6 sm:p-8">
            <div className="bg-primary/10 text-primary flex size-12 items-center justify-center rounded-lg">
              <IconBriefcaseFilled size={24} aria-hidden="true" />
            </div>
            <h3 className="font-display text-subtitle mt-5">Explore our services</h3>
            <p className="text-body text-muted-foreground mt-3">
              See how we can help with your next project.
            </p>
            <ButtonLink href={SITE_SLUGS.allServices} icon className="mt-6">
              View services
            </ButtonLink>
          </article>
        </Section>
      </main>
    </>
  )
}
