# Бэкенд

Репозиторий: https://github.com/Pavel-test123/hack_ton (DocFlow Agent, FastAPI). Локальная копия — `~/Desktop/hack_ton`, рядом с фронтом, не внутри него. Документация API — `README.md` и `AGENT.md` бэка, Swagger — http://127.0.0.1:8000/docs.

## Запуск локально (macOS)

```bash
cd ~/Desktop/hack_ton
cp env/docflow-agent.env.example env/docflow-agent.env   # API_TOKEN=dev-token
: > env/llm.env                                          # или LLM_ENABLED=true + LLM_API_KEY для черновиков
docker compose --env-file env/postgres.env up -d --build
```

API на `http://127.0.0.1:8000`. При старте бэк сам синхронизируется с pravo.gov.ru и government.ru (за 2 последних дня) и анализирует документы. Вручную: `POST /api/v1/documents/sync`, `POST /api/v1/documents/analyze-pending`.

## Как фронт ходит в API

- Все запросы — относительные `/api/v1/...`. В dev их проксирует Vite (`server.proxy` в `vite.config.ts`) на `API_PROXY_TARGET` и сам добавляет `X-API-Token` из `API_TOKEN`. Обе переменные — в `.env.local` без префикса `VITE_`, поэтому токен не попадает в бандл. В проде то же делает reverse proxy (nginx).
- `VITE_API_URL` задаём, только если фронт ходит в API напрямую, без прокси.
- Ответы валидируются zod и сразу переводятся из snake_case в модель фронта (`src/features/documents/schema.ts`). Неизвестные значения enum превращаются в `null`, а не роняют экран.
- Ошибки бэка: `{ code, message }` → `ApiError(status, body)`.

## Документы: соответствие полей

| Фронт | Бэк |
|---|---|
| важность Важно / Средне / Низко | `importance`: critical / important / informational, оценка — `importance_score` |
| тип (10 значений) | `importance_type` |
| дата | `publish_date` → `document_date` |
| описание в панели | `short_summary` → `summary` |
| подробный пересказ | `detailed_summary` → `summary` |
| первоисточник | `url` |
| счётчик «N новых документов» | число всех загруженных документов |

## Важность, поиск и страницы

Уровень берём из `importance` бэка: `critical` ≥85, `important` ≥55, иначе `informational`. Новая модель оценивает несколько измерений; старые записи сохраняют прежние оценки до пересчёта. Равномерное ранжирование на фронте больше не применяется.

Лента запрашивает `GET /api/v1/documents?limit=10&offset=…&q=…&importance=…&importance_type=…`. Поиск, фильтрация и пагинация выполняются сервером, `total` относится к выбранным условиям. `/search` с лимитом 100 больше не используется экраном ленты.

Колокольчик пока загружает общий список пачками по 200 (до 5000) и хранит просмотренные id локально. API синхронизации прочитанности между устройствами нет.

## Проверка документа

Код — `src/features/checks/`, экраны `/check` и `/check/:id`.

| Что | Эндпоинт |
|---|---|
| проверка с прогрессом | WS `/api/v1/checks/ws?filename=<имя>.pdf` |
| отчёт по id | `GET /api/v1/checks/{id}` (если его нет в локальной истории) |

`POST /api/v1/checks` — запасной транспорт при недоступности WS до отправки файла. `GET /api/v1/checks/{id}/json` — скачивание JSON; при недоступности сервера скачивается уже открытый отчёт.

### Протокол WS

- После `open` фронт шлёт PDF одним бинарным сообщением. Прогресс загрузки считаем по `socket.bufferedAmount`.
- Сервер шлёт события `{ stage, percent, message, report?, error? }` (`checkEventSchema`). Пришёл `report` — готово, `error` — ошибка с текстом бэка, закрытие без них — «Соединение прервалось».
- До отправки проверяем на фронте: только `.pdf`, не пустой, не больше 50 МБ.

### Токен

Браузерный WebSocket не умеет заголовки, поэтому бэк ждёт токен в query `?token=` (без него закрывает с кодом 1008). Фронт токен не знает: в dev для `/api/v1/checks/ws` Vite проксирует с `ws: true` и в `rewrite` дописывает `token` из `API_TOKEN`. В проде nginx должен делать то же (upgrade WebSocket + подстановка `token`), иначе проверка не подключится.

### История и подтверждение

Начиная с `e56caab` проверки хранятся в PostgreSQL. `GET /api/v1/checks?limit=100` отдаёт `items`, `total`, `retention_days`; на `/check` показываем последние 10. Источник отчёта — `GET /checks/{id}`, локальная копия больше не подменяет серверную. После проверки обновляем query-кэш истории и отчёта.

`PATCH /checks/{id}/approval` с `{ status: 'approved' }` подтверждает проверку. Ответ — карточка истории с `approval_status`, `approved_by`, `approved_at`. Это статус проверки в системе, не отправка акта во внешний реестр.

`retention_days` — срок автоматического удаления отчётов из системы (0 — удаление выключено). Это не архивный срок хранения исходного документа: поле «Срок хранения» остаётся неактивным с пояснением. Редактирования текста загруженного PDF в API нет.

### Статус и балл в UI (`levels.ts`)

| `status` | слово под кольцом | подпись |
|---|---|---|
| `blocked` | Важно | Требует серьёзной доработки |
| `needs_work` | Средне | Нужны правки |
| `ready_for_review` | Низко | Готов к согласованию |

Заполнение кольца и число внутри — `scores.overall` (0–100). Неизвестный `status` → `needs_work`, неизвестная `severity` замечания → `info`.

## Покрытие API фронтом

| Эндпоинт | Где на фронте |
|---|---|
| `GET /documents`, `GET /documents/{id}` | лента «Новые документы», страница документа |
| `POST /documents/sync` → `POST /documents/analyze-pending` | колокольчик → «Проверить новые»: синхронизация (минуты), затем анализ новых; итог — тостом «Найдено N, сводки готовы для M» |
| `GET /metrics` | колокольчик → «Всего в базе: N» |
| `GET /ready` | баннер «Нет связи с сервером» под шапкой, опрос раз в 30 с; в dev проксируется Vite, в SW исключён из SPA-fallback |
| `GET /checks/{id}/json` | итог анализа → «Скачать JSON» (с бэка, при 404 — из локальной копии) |
| `POST /documents/{id}/analyze` | страница документа → «Сформировать / Пересчитать сводку» |
| `WS /checks/ws`, `POST /checks`, `GET /checks/{id}` | проверка документа: загрузка, анализ, итог |
| `GET /drafts/templates`, `POST /drafts`, `GET /drafts`, `GET /drafts/{id}`, `PATCH /drafts/{id}`, `POST /drafts/{id}/answers`, `GET /drafts/{id}/pdf` | генерация черновика: шаблон, создание, недавние, доработка, уточнения, PDF |

Дополнительно подключены:

| Эндпоинт | Где на фронте |
|---|---|
| `GET /checks`, `PATCH /checks/{id}/approval` | серверная история и «Подтвердить» |
| `PATCH /documents/{id}/text` | страница документа ленты → «Редактировать текст», затем пересчёт сводки |
| `POST /drafts/example` | «Пример документа»: PDF / DOCX / TXT / MD до 50 МБ; возвращённый текст передаётся как `example_text` при генерации |
| `POST /drafts/improve-prompt` | «Улучшить запрос», только при создании нового черновика |
| `WS /drafts/ws` | генерация, доработка и ответы на уточнения, реальные сообщения этапов |

WS черновиков принимает `{ action: 'generate', payload: {...} }`, `{ action: 'revise', draft_id, instruction }` или `{ action: 'answers', draft_id, answers }`. События `generation_started`, `generation_progress`, `generation_done` (поле `draft`), `generation_error` проходят zod. Прокси Vite добавляет токен и для `/drafts/ws`; в проде это требуется от reverse proxy. Автоматического повтора после разрыва нет, чтобы не создать дубликат; пользователь проверяет недавние черновики перед повтором.

Вход и пользователей не подключаем по прямому указанию владельца от 04.12.2026: эту возможность планируют удалить на бэке. Самостоятельной регистрации уже нет. Общая прочитанность документов API не поддерживается.

`GET /health` не нужен — `/ready` строже (проверяет и базу). Новые API пресс-релизов и live-синхронизации документов не относятся к пунктам со скрина и отдельного интерфейса здесь пока не имеют.

WS проверки исправлен в новом бэке: получены реальные этапы и итоговый отчёт. LLM локально включён; проверены улучшение запроса, генерация и доработка. Без настроенного LLM операции возвращают ошибку. HTTP-синхронизация источников всё ещё может занимать несколько минут.

Отчёт проверки на фронте разбирает также `scores.*` (подоценки), `recommendations[]` (`priority`, `action`, `rationale`, `suggested_text`, `requires_legal_review`) и `references[]` (`act_type`, `number`, `date`, `title`/`registry_title`, `issuer`, `found_in_registry`, `status`, `notes`, `official_url`, `official_url_kind`: `publication` — прямая ссылка на акт, `search` — поиск на портале).
