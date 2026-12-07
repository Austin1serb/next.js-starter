"use client"

import { useState } from "react"
import { Button, TextLink } from "@/app/components/ui/button"

export function ControlsPreview() {
  const [activated, setActivated] = useState<string | null>(null)

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Button icon onClick={() => setActivated("Primary")}>
          Primary
        </Button>
        <Button variant="secondary" onClick={() => setActivated("Secondary")}>
          Secondary
        </Button>
        <Button variant="accent" onClick={() => setActivated("Accent")}>
          Accent
        </Button>
        <Button variant="ghost" onClick={() => setActivated("Ghost")}>
          Ghost
        </Button>
        <Button disabled>Disabled</Button>
        <TextLink href="#composition" className="text-body-sm">
          Section example
        </TextLink>
      </div>
      <p role="status" className="text-body-sm text-muted-foreground mt-3 min-h-6">
        {activated && `${activated} activated.`}
      </p>
    </div>
  )
}
