FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma
RUN npm install
COPY . .
RUN npm run build
EXPOSE 4000
CMD ["sh","-c","until npx prisma db push; do echo 'Waiting for database...'; sleep 2; done && node prisma/seed.js && node dist/index.js"]
