import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'

const files = [
  {
    from: 'backend/env/docflow-agent.env.example',
    to: 'backend/env/docflow-agent.env',
    transform: (text) => text.replace('API_TOKEN=change-me', 'API_TOKEN=dev-token'),
  },
  { from: 'backend/env/llm.env.example', to: 'backend/env/llm.env' },
  { from: 'frontend/.env.example', to: 'frontend/.env.local' },
  { from: 'bot/.env.example', to: 'bot/.env' },
]

for (const { from, to, transform } of files) {
  if (existsSync(to)) {
    console.log(`${to} уже есть`)
    continue
  }
  if (transform) writeFileSync(to, transform(readFileSync(from, 'utf8')))
  else copyFileSync(from, to)
  console.log(`${to} создан`)
}
