FROM node:20-bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive

# Install Playwright dependencies
RUN apt-get update && \
  apt-get install -y --no-install-recommends \
    ca-certificates \
    fonts-liberation \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libatspi2.0-0 \
    libcups2 \
    libdbus-1-3 \
    libdrm2 \
    libgbm1 \
    libgtk-3-0 \
    libnspr4 \
    libnss3 \
    libwayland-client0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxkbcommon0 \
    libxrandr2 \
    xdg-utils && \
  apt-get clean && \
  rm -rf /var/lib/apt/lists/*

# Install Playwright and Chromium browser
RUN npm install -g playwright@latest && \
  npx playwright install chromium --with-deps

ADD ./screenshot.js /screenshot.js

VOLUME ["/srv"]
WORKDIR /srv

ENTRYPOINT ["node", "/screenshot.js"]
