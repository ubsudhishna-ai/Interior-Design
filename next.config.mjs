/** @type {import('next').NextConfig} */
// GitHub Pages hosts this project beneath /Interior-Design.
// Vercel serves it at the domain root, so it must not inherit that prefix.
const isGitHubPages = process.env.GITHUB_PAGES === 'true'

const nextConfig = {
  output: 'export',
  ...(isGitHubPages ? { basePath: '/Interior-Design' } : {}),
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
}

export default nextConfig
