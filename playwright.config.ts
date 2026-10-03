import { defineConfig } from '@playwright/test'

// Pin dedicated ports so e2e never attaches to another repo's dev server.
const PORT = Number(process.env.PW_PORT ?? 5199)
const ALL_PORT = Number(process.env.PW_ALL_PORT ?? 5200)
const NO_X_CASE_STUDY_PORT = Number(process.env.PW_NO_X_PORT ?? 5201)

const hiddenSpecs = [
  '**/boss.spec.ts',
  '**/interview.spec.ts',
  '**/weekly.spec.ts',
  '**/hints.spec.ts',
  '**/profile.spec.ts',
]
const disabledFlagSpecs = [...hiddenSpecs, '**/x-case-study-gated.spec.ts']

export default defineConfig({
  testDir: './tests/e2e',
  webServer: [
    {
      command: `npm exec vite -- --port ${PORT} --strictPort`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: true,
      timeout: 30_000,
    },
    {
      command: `VITE_FEATURES=all npm exec vite -- --port ${ALL_PORT} --strictPort`,
      url: `http://localhost:${ALL_PORT}`,
      reuseExistingServer: true,
      timeout: 30_000,
    },
    {
      command: `VITE_FEATURES=problems,daily npm exec vite -- --port ${NO_X_CASE_STUDY_PORT} --strictPort`,
      url: `http://localhost:${NO_X_CASE_STUDY_PORT}`,
      reuseExistingServer: true,
      timeout: 30_000,
    },
  ],
  projects: [
    {
      name: 'launch',
      use: { baseURL: `http://localhost:${PORT}` },
      testIgnore: disabledFlagSpecs,
    },
    {
      name: 'all-features',
      use: { baseURL: `http://localhost:${ALL_PORT}` },
      testMatch: hiddenSpecs,
    },
    {
      name: 'case-study-disabled',
      use: { baseURL: `http://localhost:${NO_X_CASE_STUDY_PORT}` },
      testMatch: '**/x-case-study-gated.spec.ts',
    },
  ],
})
