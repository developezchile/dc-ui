# Imagen de la UI (Next.js standalone) para el VPS con Podman (ver dc-api-v2/deploy/DEPLOY.md).
#
# NEXT_PUBLIC_API_BASE_URL se incrusta en el bundle AL COMPILAR: deploy.sh la pasa como
# --build-arg (https://www.doscolas.cl/api). Cambiar el dominio obliga a reconstruir.

# --- Dependencias (capa cacheada mientras no cambie package-lock.json) ---------------------------
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# --- Build -----------------------------------------------------------------------------------------
FROM node:24-alpine AS build
WORKDIR /app
ARG NEXT_PUBLIC_API_BASE_URL
ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN test -n "$NEXT_PUBLIC_API_BASE_URL" \
    || { echo "Falta --build-arg NEXT_PUBLIC_API_BASE_URL" >&2; exit 1; }
RUN npx next build

# --- Runtime: solo el servidor standalone ----------------------------------------------------------
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
USER app

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD wget -qO- http://127.0.0.1:3000/robots.txt >/dev/null || exit 1

CMD ["node", "server.js"]
