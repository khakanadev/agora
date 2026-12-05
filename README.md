# agora

`frontend/` — React + Vite, `backend/` — FastAPI + PostgreSQL.

Нужны Git, Docker и Node.js 22.12+. Команды одинаковые для macOS и Windows.

```bash
git clone https://github.com/khakanadev/agora.git
cd agora
node setup.mjs
```

`setup.mjs` создаёт локальные `.env`-файлы из примеров. Для генерации черновиков в `backend/env/llm.env` нужны `LLM_ENABLED=true` и `LLM_API_KEY`.

## Бэкенд

```bash
cd backend
docker compose --env-file env/postgres.env up -d --build
```

API — http://127.0.0.1:8000, Swagger — http://127.0.0.1:8000/docs

## Фронтенд

```bash
cd frontend
npm install
npm run dev
```

Открыть http://localhost:5173

## Бот MAX

Отвечает в личном чате кнопкой «Открыть agora.» — не чаще раза в минуту одному человеку. Токен — в `bot/.env` (`MAX_BOT_TOKEN`).

```bash
cd bot
npm start
```
