# ==========================================
# STAGE 1 - Angular Build
# ==========================================

FROM node:26.13.0-trixie-slim AS angular-build

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY angular.json ./
COPY tsconfig*.json ./
COPY src/ ./src/
COPY public/ ./public/

RUN npm run build -- --configuration production


# ==========================================
# STAGE 2 - Backend Dependencies
# ==========================================

FROM node:26.13.0-trixie-slim AS backend-dependencies

WORKDIR /app/backend

COPY backend/package.json backend/package-lock.json ./

RUN npm ci --omit=dev


# ==========================================
# STAGE 3 - Production Runtime
# ==========================================

FROM node:26.13.0-trixie-slim AS production

ENV NODE_ENV=production

WORKDIR /app/backend

# Apply operating system updates
RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Remove unnecessary package managers
RUN rm -rf /usr/local/lib/node_modules/npm \
    /usr/local/bin/npm \
    /usr/local/bin/npx \
    /usr/local/bin/yarn \
    /usr/local/bin/yarnpkg \
    /opt/yarn*

# Copy production dependencies
COPY --from=backend-dependencies --chown=node:node \
    /app/backend/node_modules ./node_modules

# Copy package files
COPY --chown=node:node \
    backend/package.json backend/package-lock.json ./

# Copy backend application
COPY --chown=node:node backend/server.js ./
COPY --chown=node:node backend/config/ ./config/
COPY --chown=node:node backend/middleware/ ./middleware/
COPY --chown=node:node backend/routes/ ./routes/
COPY --chown=node:node backend/public-login/ ./public-login/

# Copy compiled Angular application
COPY --from=angular-build --chown=node:node \
    /app/dist/jamel-portfolio/browser \
    /app/dist/jamel-portfolio/browser

# Create private documents directory
RUN mkdir -p /app/backend/private \
    && chown node:node /app/backend/private
COPY --chown=node:node backend/services/ ./services/
COPY --chown=node:node backend/knowledge/profile.json ./knowledge/profile.json
# Run application as non-root
USER node

EXPOSE 3000

CMD ["node", "server.js"]