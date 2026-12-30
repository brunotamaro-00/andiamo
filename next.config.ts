import type { NextConfig } from "next";

// Vercel sets VERCEL=1 at build time; it packages the app itself, so the
// standalone server (Railway/Docker) is only needed elsewhere.
const isVercel = process.env.VERCEL === "1";
const isDemo = process.env.NEXT_PUBLIC_DEMO_MODE === "1";

const nextConfig: NextConfig = {
  output: isVercel ? undefined : "standalone",
  // The demo never reads the real guides (guides-demo.ts renders placeholders),
  // so keep them out of its function bundles.
  outputFileTracingExcludes: isDemo ? { "/*": ["./content/**/*"] } : undefined,
  // andiamo.lat redirects to the demo (vercel.json), except /sw.js: there it has
  // to answer 200 with the worker that uninstalls the old production's one.
  rewrites: async () => ({
    beforeFiles: [
      {
        source: "/sw.js",
        has: [{ type: "host", value: "andiamo.lat" }],
        destination: "/sw-retire.js",
      },
    ],
    afterFiles: [],
    fallback: [],
  }),
  serverExternalPackages: ["@prisma/client"],
  experimental: {
    // Client router cache: re-visiting a tab/page within 30s skips the server
    // round-trip. Server Actions purge this cache on mutation, so it never
    // serves stale data after an edit.
    staleTimes: {
      dynamic: 30,
    },
  },
};

export default nextConfig;
