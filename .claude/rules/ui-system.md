# Astryx + shadcn: как устроено и как пользоваться

Подробные правила Astryx — в `astryx-project/SKILL.md` (блок, который пишет `npx astryx init`, обновлять только командой).

## Главное

- Основа интерфейса — Astryx. Перед использованием незнакомого компонента или prop: `npx astryx component <Name>`. Props не угадываем: у Astryx текст кнопок в `label`, булевы — `isOpen`/`isDisabled`, у инпутов `value` + `onChange`.
- Новую страницу начинаем с `npx astryx build "<идея>"` → `npx astryx template <name> <path>`.
- shadcn берём только для того, чего нет в Astryx или где это явно решено. Сейчас из shadcn только Drawer.
- Компоненты одного назначения из двух библиотек не смешиваем (кнопки, инпуты, диалоги — Astryx).

## Bottom sheet: одна ветка

- Шторки — только `src/components/ui/drawer.tsx` (shadcn, ветка **Base UI**: `@base-ui/react/drawer`, стиль `base-nova`).
- Vaul не установлен и не ставится. Props Vaul (`direction`, `shouldScaleBackground`, `snapPoints` в формате Vaul, `dismissible`, `onDrag`) не используем.
- API Base UI: `open` / `onOpenChange`, `swipeDirection`, `snapPoints`, `modal`, плюс наш `showSwipeHandle`.
- Astryx `BottomSheet` параллельно не используем, чтобы шторки выглядели и вели себя одинаково.
- Многошаговые сценарии — один `Drawer`, шаг хранится в одном state, содержимое меняется внутри.

## Тема

- Тема Astryx — один файл `src/app/theme.ts`: `defineTheme({ name: 'agora', extends: neutralTheme, … })`. Наследуем стандартную neutral и переопределяем только своё: шрифт Inter Variable (кириллица есть, у Figtree её нет), акцент `#2b52f3` и производные (`--color-accent-muted`, `--color-text-accent`, `--color-icon-accent`, `--focus-outline-color`), белый `--color-background-body`, `--color-background-muted`. Цвета берутся из `brand.palette`.
- Theme editor и сгенерированные `themes/`, `src/themes/`, `src/astryx-themes.ts` больше не используем — удалены. Новый токен темы добавляем строкой в `tokens` в `theme.ts`, имена токенов — `npx astryx docs tokens`.
- Шрифт подключается в `main.tsx`: `import '@fontsource-variable/inter'`. Греческий и вьетнамский поднаборы исключены из precache (`globIgnores` в `vite.config.ts`).
- Подключение в `src/app/providers.tsx`: `<Theme theme={theme} mode="light">` → `LayerProvider` → `QueryClientProvider`.
- На `<html>` в `index.html` заранее стоят `data-theme="light" data-astryx-theme="agora"`, чтобы не было вспышки; корневой Theme потом поддерживает их сам, поэтому токены доходят и до порталов.

## CSS-слои (src/index.css)

```
@layer reset, theme, base, astryx-base, astryx-theme, components, utilities;
```

- `index.css` импортируется первым в `main.tsx`, до всего, что тянет CSS Astryx.
- Tailwind: `theme.css` → layer(theme), `preflight.css` → layer(base), `utilities.css` → layer(utilities). Не заменять на `@import "tailwindcss"`.
- Мост `tailwind-theme.css` от Astryx не подключён: shadcn сам задаёт имена `bg-primary`, `rounded-lg` и т. п.
- Любой новый глобальный CSS кладём в явный слой. Сброс без слоя ломает Astryx молча.
- После сборки порядок проверен: properties → reset → theme → base → astryx-base → astryx-theme → components → utilities.

## Единые токены

Источник правды — токены темы Astryx. Переменные shadcn — только алиасы на них (объявлены на `[data-astryx-theme]`, а не на `:root`, потому что тема задаёт токены через `@scope`):

| shadcn | Astryx |
|--------|--------|
| `--background` | `--color-background-body` |
| `--foreground` | `--color-text-primary` |
| `--card` / `--popover` | `--color-background-card` / `--color-background-popover` |
| `--primary` / `--primary-foreground` | `--color-accent` / `--color-on-accent` |
| `--secondary`, `--muted` | `--color-background-muted` |
| `--muted-foreground` | `--color-text-secondary` |
| `--accent` / `--accent-foreground` | `--color-accent-muted` / `--color-text-accent` |
| `--destructive` | `--color-error` |
| `--border` / `--input` | `--color-border` / `--color-border-emphasized` |
| `--ring` | `--focus-outline-color` |
| `rounded-sm…4xl` | `--radius-inner` / `--radius-element` / `--radius-container` / `--radius-page` |
| `font-sans` / `font-heading` | `--font-family-body` / `--font-family-heading` |

Своих значений цветов в `:root` не объявляем. Имена токенов Astryx (`--color-*`, `--radius-*`, `--spacing-*`) не переопределяем.

Проверено в браузере: Astryx Button с паддингом и фоном акцента, `--primary` резолвится в акцент, шторка shadcn берёт фон, рамку и радиус из токенов, фокус уходит в шторку и возвращается на триггер.

## Источники

- Astryx: https://astryx.atmeta.com/ — но сверяемся с документацией установленной версии: `npx astryx docs <тема>`, `npx astryx component <Name>`.
- shadcn/ui: https://ui.shadcn.com/ — MCP подключён в `.mcp.json` (версия из lockfile). Компоненты добавляем `npx shadcn add <name>`; конфиг в `components.json` (style `base-nova`).
- Паттерны UI/UX: скилл ui-ux-pro-max (https://github.com/nextlevelbuilder/ui-ux-pro-max-skill).
