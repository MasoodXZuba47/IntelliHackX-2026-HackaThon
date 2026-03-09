/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['images.unsplash.com', 'm.media-amazon.com', 'rukminim1.flixcart.com'],
    unoptimized: true,
  },
  // Improve stability
  onDemandEntries: {
    maxInactiveAge: 60 * 1000, // 1 minute
    pagesBufferLength: 50,
  },
  // Disable experimental features that might cause issues
  experimental: {
    // Add any stable experimental features here
  },
  // Better error reporting
  swcMinify: true,
  // Optimize production builds
  poweredByHeader: false,
}

export default nextConfig
