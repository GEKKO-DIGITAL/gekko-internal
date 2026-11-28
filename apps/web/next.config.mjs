/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@gekko/ui', '@gekko/constants', '@gekko/schemas'],
  serverExternalPackages: [],
}

export default nextConfig
