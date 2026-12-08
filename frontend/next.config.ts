import type { NextConfig } from 'next';

const apiProxyTarget =
  process.env.API_PROXY_TARGET ?? 'http://localhost:3000';

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  async rewrites() {
    return [
      {
        source: '/health',
        destination: `${apiProxyTarget}/health`,
      },
    ];
  },
};

export default nextConfig;
