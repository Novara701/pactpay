/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@prisma/client', '@solana/web3.js'],
  },
  webpack: (config) => {
    // Solana's web3.js uses some Node built-ins that need to be polyfilled
    // or excluded in the browser bundle.
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
    };
    return config;
  },
};

export default nextConfig;
