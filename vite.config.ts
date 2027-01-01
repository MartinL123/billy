import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { APP_NAME, APP_PITCH, APP_TAGLINE } from './src/appName'

// Deux cibles : le web (GitHub Pages, https://<user>.github.io/billy/) et l'app iOS (Capacitor, VITE_TARGET=ios),
// servie depuis le paquet de l'app : chemins relatifs, et pas de service worker.
const ios = process.env.VITE_TARGET === 'ios'
// T-159 : la démo sans compte (VITE_DEMO=1), un site à part, à poser dans n'importe quel dossier : Firebase est remplacé par
// src/demo, pas de service worker, et le navigateur lui-même refuse toute requête vers un autre site.
const demo = process.env.VITE_DEMO === '1'
const base = ios || demo ? './' : '/billy/'
const inDemo = (file: string) => fileURLToPath(new URL(`./src/demo/${file}`, import.meta.url))
const DEMO_HEAD = [
  { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: "connect-src 'self' data: blob:" }, injectTo: 'head-prepend' as const },
  { tag: 'meta', attrs: { name: 'robots', content: 'noindex' }, injectTo: 'head' as const },
]

export default defineConfig({
  base,
  resolve: demo ? { alias: { 'firebase/firestore': inDemo('firestore.ts'), 'firebase/auth': inDemo('auth.ts'), 'firebase/app': inDemo('auth.ts') } } : {},
  define: {
    // Affichée dans le profil, pour savoir quelle version tourne sur l'iPhone.
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  // MapLibre trouve son worker à côté de son propre fichier : en dev, on ne le pré-empaquette pas.
  optimizeDeps: { exclude: ['maplibre-gl'] },
  plugins: [
    // Le nom de l'app dans index.html (titre, nom sur l'écran d'accueil), repris de src/appName.ts.
    { name: 'app-name', transformIndexHtml: (html: string) => html.replaceAll('%APP_NAME%', APP_NAME).replaceAll('%APP_TAGLINE%', APP_TAGLINE).replaceAll('%APP_PITCH%', APP_PITCH) },
    ...(demo ? [{ name: 'demo-head', transformIndexHtml: () => DEMO_HEAD }] : []),
    react(),
    tailwindcss(),
    VitePWA({
      disable: demo,
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: APP_NAME,
        short_name: APP_NAME,
        description: APP_TAGLINE,
        lang: 'fr',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#1E5A50',
        background_color: '#F3F5F2',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Rappel du soir : réception du push et ouverture de l'app au toucher (public/push-sw.js).
        importScripts: ['push-sw.js'],
        // Polices et lecteur PDF inclus : tout doit s'afficher hors ligne.
        globPatterns: ['**/*.{js,mjs,css,html,svg,png,woff2}'],
        // L’image d’aperçu du lien ne sert qu’aux messageries, jamais dans l’app.
        globIgnores: ['partage.png'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        // Les tuiles de la carte restent sur l'iPhone : la carte revient vite, et s'affiche même sans réseau (audit R-032).
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.hostname === 'server.arcgisonline.com',
            handler: 'CacheFirst',
            // Statut 200 seulement : MapLibre charge les tuiles en CORS, une réponse opaque (0) serait une erreur gardée 60 jours.
            options: { cacheName: 'carte-satellite', expiration: { maxEntries: 2500, maxAgeSeconds: 60 * 24 * 3600 }, cacheableResponse: { statuses: [200] } },
          },
          {
            // Les tuiles, polices et icônes du plan : versionnées, elles ne changent pas.
            urlPattern: ({ url }) => url.hostname === 'tiles.openfreemap.org' && /\.(pbf|png|webp|json)$/.test(url.pathname) && !url.pathname.startsWith('/styles/'),
            handler: 'CacheFirst',
            options: { cacheName: 'carte-plan', expiration: { maxEntries: 2500, maxAgeSeconds: 30 * 24 * 3600 }, cacheableResponse: { statuses: [200] } },
          },
          {
            // Le style et la description des tuiles (/planet, qui donne la version en cours) : celui en cache tout de suite,
            // la mise à jour en arrière-plan. En cache longue durée, une ancienne version finirait en tuiles introuvables.
            urlPattern: ({ url }) => url.hostname === 'tiles.openfreemap.org',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'carte-style', cacheableResponse: { statuses: [200] } },
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
    // Les heures attendues par les tests sont celles de Paris, quel que soit l'ordinateur (GitHub est en UTC).
    env: { TZ: 'Europe/Paris' },
    include: ['src/**/*.test.ts'],
  },
})
