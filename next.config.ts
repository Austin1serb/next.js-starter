import process from "node:process"
import createMDX from "@next/mdx"
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  experimental: {
    useTypeScriptCli: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // remotePatterns: [
    //   {
    //     protocol: "https",
    //     hostname: "images.unsplash.com",
    //   },
    // ],
  },
  // Discover development routes only when running next dev.
  pageExtensions: [
    ...(process.env.NODE_ENV === "development" ? ["dev.tsx", "dev.ts"] : []),
    "js",
    "jsx",
    "md",
    "mdx",
    "ts",
    "tsx",
  ],
  //  development locatorJS
  turbopack: {
    rules: {
      "**/*.{tsx,jsx}": {
        condition: { all: ["development", { not: "foreign" }] },
        loaders: [
          {
            loader: "@locator/webpack-loader",
            options: {
              env: "development",
            },
          },
        ],
      },
    },
  },
}

// MDX

const withMDX = createMDX({
  // add any options here
})

export default withMDX(nextConfig)
