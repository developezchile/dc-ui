import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Servidor standalone (node server.js) para la imagen de Podman del VPS (ver Dockerfile y
  // dc-api-v2/deploy/DEPLOY.md). `next dev` no se ve afectado.
  output: "standalone",
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
