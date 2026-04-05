FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./

RUN npm ci --omit=dev

COPY prisma ./prisma
COPY src ./src
COPY server.js ./server.js
COPY README.md ./README.md

RUN npx prisma generate

EXPOSE 3000

CMD ["node", "server.js"]