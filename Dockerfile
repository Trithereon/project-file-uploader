FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

RUN npx prisma generate

USER node
EXPOSE 51114
CMD ["sh", "-c", "npx prisma migrate deploy && exec node index.js"]