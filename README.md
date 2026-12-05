# agora

`frontend/` — React + Vite, `backend/` — FastAPI + PostgreSQL.

Нужны Docker и Node.js 22.12+.

```bash
git clone https://github.com/khakanadev/agora.git
cd agora
```

## Бэкенд

```bash
cd backend
sed 's/change-me/dev-token/' env/docflow-agent.env.example > env/docflow-agent.env
cp env/llm.env.example env/llm.env   # для генерации: LLM_ENABLED=true и LLM_API_KEY
docker compose --env-file env/postgres.env up -d --build
```

API — http://127.0.0.1:8000, Swagger — http://127.0.0.1:8000/docs

## Фронтенд

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Открыть http://localhost:5173
