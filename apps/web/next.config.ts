import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@evaui/registry", "@evaui/schema"],
  reactStrictMode: true,
  poweredByHeader: false,
  webpack(config) {
    // react-resizable-panels looks for React's `Activity` and works without it.
    // Next 15 bundles a React build that has no such export, which webpack
    // would otherwise report as an error.
    config.module.rules.push({
      test: /[\\/]node_modules[\\/]react-resizable-panels[\\/]/,
      parser: { exportsPresence: false },
    });
    return config;
  },
  async headers() {
    return [
      {
        source: "/r/:path*.json",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
