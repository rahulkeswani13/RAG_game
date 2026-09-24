import { defineConfig } from '@playwright/test'

// Pin dedicated ports so e2e never attaches to another repo's dev server.
const PORT = Number(process.env.PW_PORT ?? 5199)
const ALL_PORT = Number(process.env.PW_ALL_PORT ?? 5200)

const hiddenSpecs = [
  '**/boss.spec.ts',
  '**/interview.spec.ts',
  '**/weekly.spec.ts',
  '**/hints.spec.ts',
  '**/profile.spec.ts',
]

export default defineConfig({
  testDir: './tests/e2e',
  webServer: [
    {
      command: `npm run dev -- --port ${PORT} --strictPort`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: true,
      timeout: 30_000,
    },
    {
      command: `VITE_FEATURES=all npm run dev -- --port ${ALL_PORT} --strictPort`,
      url: `http://localhost:${ALL_PORT}`,
      reuseExistingServer: true,
      timeout: 30_000,
    },
  ],
  projects: [
    {
      name: 'launch',
      use: { baseURL: `http://localhost:${PORT}` },
      testIgnore: hiddenSpecs,
    },
    {
      name: 'all-features',
      use: { baseURL: `http://localhost:${ALL_PORT}` },
      testMatch: hiddenSpecs,
    },
  ],
})
