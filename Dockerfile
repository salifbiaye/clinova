# syntax=docker/dockerfile:1
FROM node:24-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable
# Fige et met en cache pnpm dans l'image : sans ça, corepack le retélécharge à chaque démarrage
# de conteneur (y compris dans le stage runner, qui n'a pas cette couche) — un aléa réseau au
# boot suffirait alors à empêcher `prisma migrate deploy` de tourner.
RUN corepack prepare pnpm@10.27.0 --activate

FROM base AS deps
WORKDIR /app
# node:24-slim n'a pas unzip : l'extraction de l'archive Chrome par @puppeteer/browsers échoue
# sinon ("no zip archiver is available"), ce que le postinstall implicite avalait silencieusement
# (dossier de version créé mais vide) au lieu de faire échouer le build.
RUN apt-get update && apt-get install -y --no-install-recommends unzip && rm -rf /var/lib/apt/lists/*
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# PUPPETEER_SKIP_DOWNLOAD : le postinstall implicite de puppeteer (déclenché via
# onlyBuiltDependencies) tentait déjà de télécharger Chrome en parallèle de l'étape explicite
# ci-dessous, laissant un dossier de version incomplet quand l'un des deux échouait — et le
# second refusait ensuite de le retélécharger ("An earlier install of this build probably did
# not finish"). Une seule tentative, explicite, qui échoue bruyamment si ça rate vraiment.
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store PUPPETEER_SKIP_DOWNLOAD=true pnpm install --frozen-lockfile
RUN pnpm exec puppeteer browsers install chrome

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm exec prisma generate
RUN pnpm build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

# Dépendances système requises par Chromium headless (Puppeteer, génération PDF)
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates fonts-liberation libasound2 libatk-bridge2.0-0 libatk1.0-0 \
    libatspi2.0-0 libcups2 libdbus-1-3 libdrm2 libgbm1 libgtk-3-0 libnspr4 \
    libnss3 libx11-xcb1 libxcomposite1 libxdamage1 libxfixes3 libxkbcommon0 \
    libxrandr2 xdg-utils \
    && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder /app/src/generated ./src/generated
# Le binaire Chrome de Puppeteer est téléchargé pendant `pnpm install` (stage deps) dans le cache
# utilisateur, PAS dans node_modules — sans cette ligne, seul node_modules est repris et le
# binaire est perdu, d'où "Could not find Chrome" au lancement d'une génération de PDF.
COPY --from=deps /root/.cache/puppeteer /root/.cache/puppeteer

EXPOSE 3000
CMD ["sh", "-c", "pnpm exec prisma migrate deploy && pnpm start"]
