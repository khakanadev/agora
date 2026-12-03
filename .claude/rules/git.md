# Git

- Коммиты строго по Conventional Commits, на английском: `type(scope): subject` в повелительном наклонении, без точки, до 72 символов.
  Типы: `feat`, `fix`, `refactor`, `style`, `perf`, `test`, `docs`, `build`, `ci`, `chore`, `revert`.
- Один коммит — одно логическое изменение. Зависимости коммитим вместе с lockfile.
- Автор коммитов — только владелец репозитория (его git user.name/email). Никаких `Co-Authored-By`, упоминаний Claude/AI и ссылок на Claude Code — ни в коммитах, ни в описаниях PR, ни в коде.
- Не коммитим: `.env*` (кроме `.env.example`), `dist`, `node_modules`, аудио, превью theme editor, локальные настройки Claude. Всё это уже в `.gitignore`.
- Коммитим и пушим только по просьбе владельца.
