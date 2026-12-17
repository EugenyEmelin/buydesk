# --- Base stage ---
FROM node:26-alpine AS base

WORKDIR /app

# 1. Копируем манифесты до установки зависимостей для кэширования слоя
COPY shared/package.json ./shared/
COPY backend/package*.json ./backend/
RUN npm ci --prefix ./backend

# 2. Копируем исходники shared и собираем их в ./shared/dist
COPY shared ./shared
RUN npx --prefix ./backend tsc -p ./shared/tsconfig.json

# 3. Копируем схему Prisma и конфиг, затем генерируем клиент
COPY backend/prisma ./backend/prisma/
COPY backend/prisma7.config.* ./backend/
RUN (cd ./backend && npx prisma generate --config=./prisma7.config.ts)

# --- Development stage ---
FROM base AS development

COPY backend ./backend

EXPOSE 3000
WORKDIR /app/backend

CMD ["npm", "run", "start:dev"]

# --- Build stage ---
FROM base AS build

COPY backend ./backend
WORKDIR /app/backend

RUN npm run build

# --- Production stage ---
FROM node:26-alpine AS production

ENV NODE_ENV=production
WORKDIR /app

# 1. Ставим только production-зависимости (shared/package.json нужен для резолва file:../shared)
COPY shared/package.json ./shared/
COPY backend/package*.json ./backend/
RUN npm ci --prefix ./backend --omit=dev

# 2. Переносим собранные артефакты и данные Prisma из build-стейджа
COPY --from=build /app/shared/dist ./shared/dist
COPY --from=build /app/backend/dist ./backend/dist
COPY --from=build /app/backend/prisma ./backend/prisma
COPY --from=build /app/backend/prisma7.config.ts ./backend/prisma7.config.ts
COPY --from=build /app/backend/src/generated ./backend/src/generated

USER node
EXPOSE 3000
WORKDIR /app/backend

CMD ["npm", "run", "start:prod"]