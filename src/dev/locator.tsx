"use client"

import setupLocatorUI from "@locator/runtime"
import { useEffect } from "react"
/* use for development only UI to inspect the state of the application */
export function Locator() {
  useEffect(() => {
    // Its introduction popup otherwise covers the sidebar footer.
    setupLocatorUI({ showIntro: false })
  }, [])

  return null
}
