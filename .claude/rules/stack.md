# Стек и структура

## Версии (зафиксированы в package-lock.json)

- React 19, TypeScript 7 в strict (+ `noUncheckedIndexedAccess`, `noImplicitOverride`)
- Vite 8, `@vitejs/plugin-react`, Tailwind v4 через `@tailwindcss/vite`
- React Router 8 (data router: `createBrowserRouter` + `RouterProvider` из `react-router`)
- TanStack Query 5, Zod 4
- Astryx 0.7.17 (`@astryxdesign/core`, тема в `src/app/theme.ts`), shadcn/ui ветка Base UI (`@base-ui/react`)
- vite-plugin-pwa 2, стратегия `injectManifest`, свой `src/sw.ts` на workbox
- Линтер oxlint

Пакетный менеджер — npm. Зависимости ставим только через npm, lockfile коммитим вместе с package.json. Новую зависимость добавляем точечно и проверяем, что lockfile изменился.

## Команды

- `npm run dev` — дев-сервер
- `npm run build` — `tsc -b` + сборка + service worker
- `npm run lint` — oxlint
- `npx astryx doctor --built dist` — обязателен перед сдачей сборки, ошибок быть не должно

## Структура

```
src/
  app/            провайдеры, роутер, корневой layout, query client
  pages/          экраны (по маршрутам)
  features/       пользовательские сценарии (саммари, генерация, проверка)
  shared/
    api/          http-клиент, ws-клиент, схемы
    config/       env (валидируется zod)
    pwa/          регистрация и обновление SW
  components/ui/  shadcn-компоненты (только то, чего нет в Astryx)
  config/brand.ts палитра и акцент из макета
  app/theme.ts    тема Astryx (neutral + наши токены)
  sw.ts           service worker (проверяется в tsconfig.app.json)
```

Импорты внутри src — через алиас `@/`.

TS-конфиги: `tsconfig.json` (корень со ссылками и алиасом для shadcn CLI), `tsconfig.app.json` (весь `src`, включая service worker), `tsconfig.node.json` (`vite.config.ts` под Node).

## Данные

- Каждый ответ сервера проходит через zod-схему (`request(path, schema)`), тип выводится из схемы.
- `env` валидируется zod при старте. Токен и адрес бэка — в `.env.local` для прокси Vite (см. backend.md). Образец — `.env.example`.
- Query-ключи — массивы с префиксом фичи: `['summary', id, mode]`.
- 4xx не ретраим, остальное — до 2 повторов (настроено в `query-client.ts`).
- У каждого сетевого экрана четыре состояния: loading (Skeleton), error (сообщение + повтор), empty (объяснение + действие), success.

## PWA

- `registerType: 'prompt'`: когда готова новая версия, показывается тост «Доступна новая версия» с кнопкой «Обновить» (`useServiceWorkerUpdate`).
- SW: precache сборки, SPA-fallback на `index.html` (кроме `/api/`), CacheFirst для внешних изображений.
- Иконки пока svg-заглушка — заменить на PNG 192/512 + maskable, когда будет логотип.
