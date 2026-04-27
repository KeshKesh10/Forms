FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY src ./src
COPY vitest.config.mjs ./vitest.config.mjs

EXPOSE 3001

CMD ["npm", "run", "start"]