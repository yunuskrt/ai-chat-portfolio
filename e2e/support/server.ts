const PORT = 3100

export const SECOND = 1000

export const BASE_URL = `http://localhost:${PORT}`

// The production build; an empty value wins over the one in .env.local
export const createServer = (env: Record<string, string>) => ({
  command: `npx next start --port ${PORT}`,
  url: `${BASE_URL}/en`,
  timeout: 60 * SECOND,
  reuseExistingServer: false,
  env,
})
