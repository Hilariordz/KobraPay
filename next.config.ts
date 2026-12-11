import type { NextConfig } from "next";

const privateKeys = ["PEY_API_KEY", "PEY_WEBHOOK_SECRET", "SUPABASE_SERVICE_ROLE_KEY"];
const privateValues = privateKeys.map(name => process.env[name]).filter(Boolean);
for (const [name, value] of Object.entries(process.env)) {
  if (name.startsWith("NEXT_PUBLIC_") &&
      (privateKeys.includes(name.slice("NEXT_PUBLIC_".length)) || (value && privateValues.includes(value)))) {
    throw new Error("Hay una credencial privada en la configuración pública de Next.js.");
  }
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          ...(process.env.NODE_ENV === "production"
            ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
            : []),
        ],
      },
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      { source: "/pos/movimientos", destination: "/pos/transactions", permanent: true },
      { source: "/pos/perfil", destination: "/pos/profile", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
