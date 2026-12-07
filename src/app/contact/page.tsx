import type { Metadata } from "next"
import { connection } from "next/server"
import * as React from "react"
import { SITE_SLUGS } from "@/config/site-config"
import { ContactForm } from "./contact-form"
import { getTurnstileSiteKey } from "./utils/turnstile"

// Keep the widget's enabled state in sync with the server's runtime secret configuration.
async function RuntimeContactForm() {
  await connection()
  return <ContactForm turnstileSiteKey={getTurnstileSiteKey()} />
}

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact",
  alternates: {
    canonical: SITE_SLUGS.contact,
  },
}
const ContactPage: React.FC = () => {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-6 pt-28 pb-16">
      <h1 className="text-foreground text-4xl font-bold">Contact</h1>
      <p className="text-foreground/80 mt-4 max-w-2xl text-lg">
        Tell us how we can help. We&apos;ll get back to you soon.
      </p>
      <React.Suspense fallback={null}>
        <RuntimeContactForm />
      </React.Suspense>
    </main>
  )
}

export default ContactPage
