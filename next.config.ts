import type { NextConfig } from "next";
import fs from "fs";
import path from "path";

const isExport = process.env.NEXT_EXPORT === 'true';

const nextConfig: NextConfig = {
  serverExternalPackages: ['mysql2', 'bcryptjs'],
  ...(isExport ? { output: 'export' } : {}),
  distDir: process.env.ACEPACK_BUILD_DIR || ".next",
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "**" }
    ],
  },
  // Same 301s as www.acepack.co.in: old hinge-container posts were merged into one article.
  async redirects() {
    const legacyRedirects = [
      'hinge-cups-for-food-packaging-uses-and-benefits',
      'maximizing-kitchen-efficiency-with-hinge-containers',
      'the-role-of-hinge-containers-in-food-packaging',
      'hinged-plastic-sauce-containers',
      'three-perks-of-hinge-containers',
    ].map((slug) => ({
      source: `/blog/${slug}`,
      destination: '/blog/why-hinge-cups-are-useful-for-sauce-and-topping-packaging',
      statusCode: 301 as const,
    })).concat(
      // The live menu's export brochure viewer; our catalogues live in the Download Center.
      ['/Catalogues/Ace_Packaging_Export_Brochure.php', '/Catalogues/Ace_Packaging_Export_Brochure'].map((source) => ({
        source,
        destination: '/downloads',
        statusCode: 301 as const,
      }))
    );
    return [
      ...legacyRedirects,
      // Pages moved to new URLs; old links and the live site's /aboutus and /contactus keep working.
      ...['/about', '/aboutus'].map((source) => ({ source, destination: '/about-us', statusCode: 301 as const })),
      ...['/contact', '/contactus'].map((source) => ({ source, destination: '/contact-us', statusCode: 301 as const })),
      { source: '/categories/:category/:product', destination: '/:category/:product', statusCode: 301 as const },
      { source: '/categories/:category', destination: '/:category', statusCode: 301 as const },
      // Certificates are view-only: block the direct file link (307 so browsers don't cache it forever).
      { source: '/downloads/certificates/:path*', destination: '/quality', statusCode: 307 as const },
      // Documents are released only through an approved request's emailed link (/api/documents/download).
      { source: '/downloads/:path+', destination: '/downloads', statusCode: 307 as const },
    ];
  },
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive, nosnippet",
          },
        ],
      },
      {
        source: "/api/admin/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive, nosnippet",
          },
        ],
      },
    ];
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.plugins.push({
        apply(compiler: any) {
          compiler.hooks.afterEmit.tap("LinkServerChunks", () => {
            try {
              const serverDir = path.resolve(compiler.outputPath);
              const chunksDir = path.join(serverDir, "chunks");
              if (fs.existsSync(chunksDir)) {
                const files = fs.readdirSync(chunksDir);
                for (const file of files) {
                  const src = path.join(chunksDir, file);
                  const dest = path.join(serverDir, file);
                  if (!fs.existsSync(dest) && fs.statSync(src).isFile()) {
                    fs.copyFileSync(src, dest);
                  }
                }
              }
            } catch (err) {
              // Ignore copy error
            }
          });
        },
      });
    }
    return config;
  },
};

export default nextConfig;
