# MayakDefect Frontend

SPA-фронтенд для системы учёта и анализа производственного брака **MayakDefect** (работает с API бэкенда `MayakBackend`).

## Стек

- React 19 + TypeScript (`strict`)
- Vite
- Tailwind CSS v4 + компоненты `shadcn/ui` (`src/components/ui`)
- TanStack Query v5
- Zustand
- React Hook Form + Zod
- React Router v7 (data router, protected routes)
- Axios (единый клиент с `baseURL: "/api"` и Bearer-интерсептором)

## Запуск через Docker

### Сборка образа

```bash
docker build -t mayak-frontend ./frontend
```

### Запуск в составе `docker-compose`

Добавьте сервис `frontend` в `docker-compose.yml` рядом с `app`:

```yaml
  frontend:
    build: ./frontend
    restart: unless-stopped
    depends_on:
      - app
    ports:
      - "3000:80"
```

Запуск:

```bash
docker compose up -d --build frontend
```

После запуска интерфейс будет доступен по адресу:

```text
http://<host-ip>:3000
```

Nginx проксирует все запросы `/api/*` на `http://app:8000/*`.

## Локальная разработка

Убедитесь, что бэкенд запущен на `http://localhost:8000` (Vite проксирует `/api` на этот адрес).

```bash
npm ci
npm run dev
```

Проверка типов и production-сборка:

```bash
npm run build
```
