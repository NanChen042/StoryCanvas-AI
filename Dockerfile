# ----------------------------------------------------
# Stage 1: Builder
# ----------------------------------------------------
FROM node:22-alpine AS builder

WORKDIR /app

# Install build dependencies
RUN apk add --no-cache python3 make g++ ffmpeg

COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci

# Generate Prisma Client
RUN npm run db:generate

COPY . .

# Build Nuxt application
RUN npm run build

# ----------------------------------------------------
# Stage 2: Production Runner
# ----------------------------------------------------
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

# Install runtime ffmpeg for video encoding
RUN apk add --no-cache ffmpeg

COPY --from=builder /app/.output ./.output
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules

# Ensure upload/temporary directories exist
RUN mkdir -p ./public/uploads ./.tmp/exports

EXPOSE 3000

CMD ["sh", "-c", "npx prisma db push ; node .output/server/index.mjs"]
