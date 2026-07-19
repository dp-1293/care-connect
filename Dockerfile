# Stage 1: Build Client Frontend
FROM node:22-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ .
RUN npm run build

# Stage 2: Build & Run Full-Stack Server
FROM node:22-alpine
WORKDIR /app/server
COPY server/package*.json ./
COPY server/prisma ./prisma
RUN npm install
COPY server/ .
COPY --from=client-build /app/client/dist ./public
RUN npm run build

EXPOSE 10000 4000
CMD ["sh", "-c", "until npx prisma db push; do echo 'Waiting for database...'; sleep 2; done && node prisma/seed.js && node dist/index.js"]
