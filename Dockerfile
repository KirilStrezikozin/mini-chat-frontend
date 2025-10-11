FROM node:20-alpine

WORKDIR /app

COPY package.json ./

RUN npm install

COPY src/ ./src/
COPY public/ ./public/
COPY .env next.config.ts package.json postcss.config.js tsconfig.json ./

CMD ["npm", "run", "dev"]
