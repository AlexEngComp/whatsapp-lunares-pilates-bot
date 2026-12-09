# Node 20 + Chromium para o whatsapp-web.js (Puppeteer)
FROM node:20-slim

# Dependências do Chromium / Puppeteer
RUN apt-get update && apt-get install -y --no-install-recommends \
  chromium \
  ca-certificates \
  fonts-liberation \
  libasound2 \
  libatk-bridge2.0-0 \
  libatk1.0-0 \
  libcups2 \
  libdbus-1-3 \
  libgdk-pixbuf-2.0-0 \
  libnspr4 \
  libnss3 \
  libx11-xcb1 \
  libxcomposite1 \
  libxdamage1 \
  libxrandr2 \
  xdg-utils \
  && rm -rf /var/lib/apt/lists/*

ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
ENV NODE_ENV=production

WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --omit=dev
COPY . .

# O bot precisa de disco persistente para:
# - src/.wwebjs_auth (sessão do QR, senão precisa escanear de novo a cada restart)
# - src/appointments.json (agendamentos)
VOLUME ["/app/src/.wwebjs_auth", "/app/src"]

CMD ["node", "src/index.js"]
