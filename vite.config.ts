import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';
import {SEO_ROUTES, type PublicSeoPath} from './src/seo/seoRoutes';

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'icon.svg'],
        manifest: {
          id: '/',
          name: 'KHĀLI BUS — Nepal Ride Sharing',
          short_name: 'KHĀLI BUS',
          description:
            'Nepal intercity & return ride-sharing platform connecting drivers with empty seats and passengers.',
          theme_color: '#b91c1c',
          background_color: '#ffffff',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          navigateFallbackDenylist: [/^\/api\//],
          runtimeCaching: [
            {
              urlPattern: /^\/api\/.*/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'generate-seo-route-html',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const baseHtmlPath = path.join(distDir, 'index.html');
          if (!fs.existsSync(baseHtmlPath)) {
            return;
          }
          const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8');
          const homeMeta = SEO_ROUTES['/'];
          const subRoutes: PublicSeoPath[] = [
            '/find-ride',
            '/offer-ride',
            '/login',
            '/about',
            '/contact',
          ];

          for (const routePath of subRoutes) {
            const meta = SEO_ROUTES[routePath];
            const routeHtml = baseHtml
              .replace(
                `<title>${escapeHtmlAttr(homeMeta.title)}</title>`,
                `<title>${escapeHtmlAttr(meta.title)}</title>`,
              )
              .replace(
                `property="og:title"\n      content="${escapeHtmlAttr(homeMeta.title)}"`,
                `property="og:title"\n      content="${escapeHtmlAttr(meta.title)}"`,
              )
              .replace(
                `name="twitter:title"\n      content="${escapeHtmlAttr(homeMeta.title)}"`,
                `name="twitter:title"\n      content="${escapeHtmlAttr(meta.title)}"`,
              )
              .replace(
                `name="description"\n      content="${escapeHtmlAttr(homeMeta.description)}"`,
                `name="description"\n      content="${escapeHtmlAttr(meta.description)}"`,
              )
              .replace(
                `property="og:description"\n      content="${escapeHtmlAttr(homeMeta.description)}"`,
                `property="og:description"\n      content="${escapeHtmlAttr(meta.description)}"`,
              )
              .replace(
                `name="twitter:description"\n      content="${escapeHtmlAttr(homeMeta.description)}"`,
                `name="twitter:description"\n      content="${escapeHtmlAttr(meta.description)}"`,
              )
              .replace(
                `"url": "${homeMeta.canonicalUrl}",\n            "name": "${homeMeta.title}",\n            "description": "${homeMeta.description}"`,
                `"url": "${meta.canonicalUrl}",\n            "name": "${meta.title}",\n            "description": "${meta.description}"`,
              )
              .replace(
                `<link rel="canonical" href="${homeMeta.canonicalUrl}" />`,
                `<link rel="canonical" href="${meta.canonicalUrl}" />`,
              )
              .replace(
                `<meta property="og:url" content="${homeMeta.canonicalUrl}" />`,
                `<meta property="og:url" content="${meta.canonicalUrl}" />`,
              )
              .replace(
                `<meta name="twitter:url" content="${homeMeta.canonicalUrl}" />`,
                `<meta name="twitter:url" content="${meta.canonicalUrl}" />`,
              );

            const slug = routePath.slice(1);
            fs.writeFileSync(path.join(distDir, `${slug}.html`), routeHtml, 'utf8');
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('node_modules/firebase') ||
              id.includes('node_modules/@firebase')
            ) {
              return 'firebase-vendor';
            }
            if (
              id.includes('node_modules/react') ||
              id.includes('node_modules/react-dom')
            ) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'ui-icons';
            }
            return undefined;
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
