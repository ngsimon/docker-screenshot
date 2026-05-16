FROM mcr.microsoft.com/playwright:v1.60.0-noble

ENV NODE_ENV=production

WORKDIR /app

COPY package.json package-lock.json ./
RUN PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --omit=dev

COPY rasterize.js ./

VOLUME ["/srv"]
WORKDIR /srv

ENTRYPOINT ["node", "/app/rasterize.js"]
