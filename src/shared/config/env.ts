import { z } from 'zod'

const schema = z.object({
  VITE_API_URL: z.url(),
  VITE_WS_URL: z.url(),
  VITE_API_MOCKS: z.stringbool().default(false),
})

export const env = schema.parse(import.meta.env)
