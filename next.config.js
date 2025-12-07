/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  // Disable ESLint during builds (warnings treated as errors)
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Disable TypeScript checks during builds
  typescript: {
    ignoreBuildErrors: true,
  },
  // Enable standalone output for Docker
  output: 'standalone',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'your-bucket.r2.cloudflarestorage.com',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60,
  },
  // Disable source maps in production for smaller bundles
  productionBrowserSourceMaps: false,
  // Experimental features for better build stability
  experimental: {
    optimizePackageImports: ['@radix-ui/react-*', 'lucide-react'],
  }
};

module.exports = nextConfig;
