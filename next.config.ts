import type { NextConfig } from "next";

// 开发环境不使用 basePath，生产环境（GitHub Pages）使用
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  // GitHub Pages 只认目录 index.html 或 .html 文件，目录式路由可避免无扩展名 404
  trailingSlash: true,
  basePath: basePath,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ["@chakra-ui/react"],
  },
};

export default nextConfig;
