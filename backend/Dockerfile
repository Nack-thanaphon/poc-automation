ARG NODE_VERSION=20
FROM node:${NODE_VERSION}-bullseye-slim AS base

WORKDIR /app

RUN apt-get update && apt-get install -y \
    wget \
    gnupg \
    ca-certificates \
    fonts-liberation \
    libasound2 \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libatspi2.0-0 \
    libcups2 \
    libdbus-1-3 \
    libdrm2 \
    libgbm1 \
    libgtk-3-0 \
    libnspr4 \
    libnss3 \
    libwayland-client0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxkbcommon0 \
    libxrandr2 \
    xdg-utils \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json pnpm-lock.yaml* ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

RUN pnpm exec playwright install chromium --with-deps

FROM base AS development

COPY . .

RUN pnpm prisma generate

ENV NODE_ENV=development
CMD ["pnpm", "start:dev"]

FROM base AS production

COPY . .

RUN pnpm prisma generate
RUN pnpm build

RUN ls -la dist/ && test -f dist/main.js

ENV NODE_ENV=production
EXPOSE 3001
CMD ["node", "dist/main.js"]
