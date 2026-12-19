FROM node:24-bookworm-slim

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

RUN DATABASE_URL=postgresql://generate:generate@localhost:5432/ricedit npm run db:generate

EXPOSE 3000

CMD ["sh", "-c", "npm run db:deploy && npm run dev"]
