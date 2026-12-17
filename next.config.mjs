// GitHub Pages supplies its deployment prefix. Keep normal Next.js builds server-capable.
const pages = process.env.GITHUB_PAGES_EXPORT === 'true'

/** @type {import('next').NextConfig} */
const nextConfig = pages
    ? {
          output: 'export',
          basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
          trailingSlash: true,
          images: { unoptimized: true },
      }
    : {}

export default nextConfig
