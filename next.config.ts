import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei'],

  // Compress assets with gzip/brotli in production
  compress: true,

  // Optimize images by default
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 7, // 1 week
  },

  // Strict mode for catching performance issues early
  reactStrictMode: false, // Keep false — R3F does not work well with StrictMode double-invoke

  // Experimental: enable package import optimization for large libs
  experimental: {
    optimizePackageImports: ['three', '@react-three/fiber', '@react-three/drei', 'lucide-react'],
  },

  // HTTP headers for caching static assets
  async headers() {
    return [
      {
        source: '/(.*\\.(?:js|css|woff2|woff|ttf|png|jpg|webp|avif|svg|ico))',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
        ],
      },
    ]
  },
};

export default nextConfig;
