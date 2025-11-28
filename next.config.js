/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    domains: [
      'localhost',
      'your-bucket.r2.cloudflarestorage.com',
      'lh3.googleusercontent.com',
      'images.unsplash.com'
    ],
    formats: ['image/avif', 'image/webp']
  },
  // Disable source maps in production for smaller bundles
  productionBrowserSourceMaps: false,
  // Experimental features for better build stability
  experimental: {
    optimizePackageImports: ['@radix-ui/react-*', 'lucide-react'],
  }
};

module.exports = nextConfig;
