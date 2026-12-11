import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  ...(process.env.INFINITYFREE_BUILD === 'true'
    ? { output: 'export', trailingSlash: true }
    : {}),
  outputFileTracingRoot: process.cwd(),
};

export default nextConfig;
