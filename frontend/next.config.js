/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.mk.co.kr',
      },
      {
        protocol: 'https',
        hostname: 'file.mk.co.kr',
      },
      {
        protocol: 'http',
        hostname: '*.mk.co.kr',
      },
    ],
  },
}

module.exports = nextConfig
