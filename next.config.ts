import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // @ts-ignore
  allowedDevOrigins: ["192.168.1.7", "localhost:3000", "192.168.1.7:3000"],
  output: "export",
  images: {
    unoptimized: true
  }
};

export default nextConfig;

