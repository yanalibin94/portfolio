import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/verax", destination: "/verax-case-study.html" }];
  },
};

export default nextConfig;
