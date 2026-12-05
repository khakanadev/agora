# Стек и структура

Монорепа: фронт — `frontend/`, бэк — `backend/`. Всё ниже про фронт, пути и команды — от `frontend/`.

## Версии (зафиксированы в package-lock.json)

- React 19, TypeScript 7 в strict (+ `noUncheckedIndexedAccess`, `noImplicitOverride`)
- Vite 8, `@vitejs/plugin-react`, Tailwind v4 через `@tailwindcss/vite`
- React Router 8 (data router: `createBrowserRouter` + `RouterProvider` из `react-router`)
- TanStack Query 5, Zod 4
- Astryx 0.7.17 (`@astryxdesign/core`, тема в `src/app/theme.ts`), shadcn/ui ветка Base UI (`@base-ui/react`)
- vite-plugin-pwa 2, стратегия `injectManifest`, свой `src/sw.ts` на workbox
- pdfjs-dist 6.5 — предпросмотр PDF черновика; чанк `assets/pdf-*.js` и воркер (`.mjs`) в precache не входят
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

## Команды сборки под платформы

- `npm run dev` / `npm run build` — веб-версия (PWA), результат в `dist/`.
- `npm run dev:max` / `npm run build:max` — мини-приложение MAX (`--mode max`), результат в `dist-max/`. Тот же код и стиль; отличается только слой `src/shared/platform`.

## PWA

- `registerType: 'prompt'`: когда готова новая версия, показывается тост «Доступна новая версия» с кнопкой «Обновить» (`useServiceWorkerUpdate`).
- Манифест (`vite.config.ts`): `id`, название «agora. — нормативные акты», описание, категории, `display: standalone` без фиксации ориентации, иконки `public/icons/` (192, 512, maskable 512; `apple-touch-icon.png` 180 на белом фоне, `icon-32.png`), ярлыки «Генерация черновика» / «Проверить документ» / «Новые документы», скриншоты `public/screenshots/` (узкие 390×844 и широкие 1280×800, в precache не попадают). Иконки отрисованы из `src/assets/agora.svg` (viewBox обрезан по рисунку).
- SW (`src/sw.ts`): precache сборки; SPA-fallback на `index.html` (кроме `/api/`, `/ready`); CacheFirst для внешних картинок; NetworkFirst (таймаут 8 с, 300 записей, 7 дней) для GET `/api/v1/documents|checks|drafts`, кроме файлов `pdf|docx|json` и `ws` — без сети показываются последние загруженные данные и баннер «Нет связи с сервером».
- Установка: `watchInstallPrompt()` в `main.tsx` ловит `beforeinstallprompt`; кнопка «Установить» в шапке (`src/shared/pwa/install-button.tsx`) — системное окно установки, на iOS — шторка с инструкцией «Поделиться → На экран „Домой“ → Добавить». Скрыта в MAX и в уже установленном приложении.
- Проверено в Chrome: ошибок установки нет, офлайн открываются все экраны.

## MAX (мини-приложение)

- Документация: https://dev.max.ru/docs/webapps/bridge. Мини-приложение работает только внутри чат-бота; подключение — для юрлиц, ИП и самозанятых, резидентов РФ.
- Сборка `--mode max`: плагин `maxBridge()` подключает `https://st.max.ru/js/max-web-app.js`, `VitePWA({ disable: true })` — без манифеста и SW.
- Всё платформенное — только через `src/shared/platform`: `isMaxBuild`, `maxApp()` (есть `window.WebApp.initData`), `openExternal`, `downloadFromApi` (в MAX — `WebApp.downloadFile` для https; на сенсорных устройствах — прямая ссылка в момент нажатия, иначе мобильные браузеры блокируют скачивание после `fetch`; на компьютере — `fetch` + `saveBlob`, чтобы сохранить понятное имя файла), `useDeliverFile` (файлы, собранные в браузере: на телефоне — тост «Файл готов» с кнопкой «Скачать», чтобы скачивание шло от нового нажатия), `saveBlob`, `haptic`, `canPrint`. Компоненты не обращаются к `window.WebApp` напрямую.
- `useMaxBridge()` в корневом layout: системная кнопка «Назад» MAX видна, пока есть история внутри приложения, и делает `navigate(-1)` (шторки и шаги уже в истории); клики по `a[target=_blank]` уходят в `WebApp.openLink`.
- В MAX скрыты «Установить» и «Сохранить в PDF» (печати в webview нет). Вибрация: успех/ошибка генерации и проверки.
- Сервер обязан валидировать `initData` (https://dev.max.ru/docs/webapps/validation), если появятся пользовательские данные; сейчас входа нет.
