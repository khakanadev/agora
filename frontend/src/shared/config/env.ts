import { z } from 'zod'

const schema = z.object({
  VITE_API_URL: z.url().optional(),
  VITE_WS_URL: z.url().optional(),
})

export const env = schema.parse(import.meta.env)
