/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@gekko/ui', '@gekko/constants', '@gekko/schemas'],
  experimental: {
    serverComponentsExternalPackages: [],
  },
}

export default nextConfig
