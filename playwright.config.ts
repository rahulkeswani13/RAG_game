import { defineConfig } from '@playwright/test'

// Pin a dedicated port so e2e never attaches to another repo's dev server
// squatting on the default Vite port (this exact mixup bit us before).
const PORT = Number(process.env.PW_PORT ?? 5199)

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: `http://localhost:${PORT}`,
  },
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 30_000,
  },
})
