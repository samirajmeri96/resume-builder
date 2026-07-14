# Resume Builder — Node + Express + Puppeteer, fully self-contained.
# Chromium is installed from Debian so no browser is downloaded at npm install
# time and there is zero dependency on the host machine.
FROM node:22-bookworm

# Only what Puppeteer actually needs on top of the full Node image:
#   chromium         — the browser (not shipped in any Node image)
#   fonts-liberation — Arial/Helvetica substitute so text renders (no tofu boxes)
# ca-certificates is already present in the full image; the PDFs use no emoji.
RUN apt-get update && apt-get install -y --no-install-recommends \
      chromium \
      fonts-liberation \
    && rm -rf /var/lib/apt/lists/*

# Tell puppeteer-core where Chromium lives (installed by apt above).
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium \
    NODE_ENV=production \
    PORT=5050

WORKDIR /app

# Install dependencies first for better layer caching.
COPY package*.json ./
RUN npm install --omit=dev

# Copy the application source.
COPY . .

EXPOSE 5050

CMD ["node", "server.js"]
