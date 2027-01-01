import { defineConfig, devices } from '@playwright/test'

// T-063 : tests de bout en bout de la balade (protocole de casse, docs/profondeur/03-protocole-casse.md).
// WebKit, iPhone 390 × 844, faux pont iOS (e2e/fakeIphone.ts), émulateurs Firebase. Voir e2e/README.md.
// Trois builds du même code (T-136) : la première version, telle qu’en ligne, et celle avec la carte (VITE_CARTE=1) pour
// que les parcours de balade, gelés, restent vérifiés ; et la démo sans compte (T-159).
const PORTS = { v1: 4179, carte: 4180, demo: 4181 }
const url = (port: number) => `http://127.0.0.1:${port}/billy/`
const MAP_SPECS = /(balade|panneau|situer)\.spec\.ts/
const DEMO_SPECS = /demo\.spec\.ts/

const server = (name: keyof typeof PORTS, env = '') => ({
  // Un build branché sur les émulateurs, dans son propre dossier (dist reste celui de la production).
  command: `${env} VITE_USE_EMULATORS=true VITE_VAPID_PUBLIC_KEY=AQID VITE_SIGNUP_OPEN=true VITE_CONTACT_EMAIL=contact@exemple.fr npx vite build --outDir .e2e-dist/${name} --emptyOutDir --bypass-lock && npx vite preview --base /billy/ --outDir .e2e-dist/${name} --host 127.0.0.1 --port ${PORTS[name]} --strictPort --bypass-lock`,
  url: url(PORTS[name]),
  reuseExistingServer: !process.env.CI,
  timeout: 240_000,
})

export default defineConfig({
  testDir: 'e2e',
  globalSetup: './e2e/global-setup.ts',
  // Chaque test a son propre compte, mais un seul émulateur : pas de parallélisme, des résultats lisibles.
  workers: 1,
  fullyParallel: false,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['iPhone 13'],
    // Safari par défaut ; E2E_NAVIGATEUR=chromium (et E2E_CHEMIN, son exécutable) là où WebKit ne s’installe pas.
    browserName: (process.env.E2E_NAVIGATEUR as 'webkit' | 'chromium' | undefined) ?? 'webkit',
    launchOptions: process.env.E2E_CHEMIN ? { executablePath: process.env.E2E_CHEMIN } : {},
    viewport: { width: 390, height: 844 },
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    // Le service worker (mise à jour automatique) rechargerait la page au milieu d'un test.
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'v1', testIgnore: [MAP_SPECS, DEMO_SPECS], use: { baseURL: url(PORTS.v1) } },
    { name: 'carte', testMatch: MAP_SPECS, use: { baseURL: url(PORTS.carte) } },
    // T-159 : la démo sans compte, sans émulateur ni Firebase.
    { name: 'demo', testMatch: DEMO_SPECS, use: { baseURL: url(PORTS.demo) } },
  ],
  webServer: [server('v1', 'VITE_TEST_PRIVE=1'), server('carte', 'VITE_CARTE=1'), server('demo', 'VITE_DEMO=1')],
})
