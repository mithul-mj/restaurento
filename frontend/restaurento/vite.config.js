import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const devSitemapPlugin = () => ({
  name: 'dev-sitemap-xml',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (req.url === '/sitemap.xml') {
        try {
          const { default: sitemapHandler } = await import('./api/sitemap.js');
          return await sitemapHandler(req, {
            setHeader: (k, v) => res.setHeader(k, v),
            status: (code) => {
              res.statusCode = code;
              return { send: (body) => res.end(body) };
            },
          });
        } catch (err) {
          return next(err);
        }
      }
      return next();
    });
  },
});

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    devSitemapPlugin(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['log.png', 'LogoWithText.png', 'appIcon.png'],
      workbox: {
        // Ensure browser requests to static/serverless SEO endpoints bypass SPA HTML fallback
        navigateFallbackDenylist: [/^\/robots\.txt$/, /^\/sitemap\.xml$/, /^\/api\//],
      },
      manifest: {
        name: 'Restaurento',
        short_name: 'Restaurento',
        description: 'Premium Restaurant Experience & Booking Platform',
        theme_color: '#ff5e00',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/appIcon.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/appIcon.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/appIcon.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      }
    })
  ],
  server: {
    host: true, // Allow connections from the network/tunnels
  },
  resolve: {
    alias: {
      react: "react",
      "react-dom": "react-dom",
    },
  },
})
