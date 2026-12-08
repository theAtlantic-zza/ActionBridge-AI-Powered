import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  serverExternalPackages: ["pdfjs-dist/legacy/build/pdf.mjs"],
};

if (process.env.NEXT_PUBLIC_PAGES_BUILD === "true") {
  nextConfig.output = "export";
  nextConfig.basePath = process.env.PAGES_BASE_PATH ?? "/ActionBridge-AI-Powered";
  // App pages and layouts use .tsx. The .ts POST routes run in the Node edition.
  nextConfig.pageExtensions = ["tsx"];
  nextConfig.trailingSlash = true;
}

export default nextConfig;
