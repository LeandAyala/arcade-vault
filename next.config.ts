import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permite abrir el servidor de desarrollo desde otros dispositivos de la red local
  // (p. ej. el móvil en http://192.168.1.16:3000). Sin esto Next bloquea los assets
  // de desarrollo, la página no se hidrata y los juegos no cargan.
  allowedDevOrigins: ["192.168.1.16", "192.168.*.*"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
