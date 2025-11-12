# Multi-stage Dockerfile for NestJS Backend Application
# Optimized for production deployment with security best practices

# ===================================
# Stage 1: Builder/Development Stage
# ===================================
FROM node:18-alpine AS builder

# Install pnpm globally for consistent package management
RUN npm install -g pnpm@10.19.0

# Set working directory
WORKDIR /app

# Create non-root user for security (even in build stage)
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001 -G nodejs

# Copy package files for dependency installation
COPY package.json pnpm-lock.yaml ./

# Install all dependencies (including dev dependencies for build)
RUN pnpm install --frozen-lockfile

# Copy source code and configuration files
COPY . .

# Generate Prisma client
RUN pnpm exec prisma generate

# Build the application
RUN pnpm run build

# Verify build output exists
RUN ls -la dist/ && test -f dist/main.js

# ===================================
# Stage 2: Production Runtime Stage
# ===================================
FROM node:18-alpine AS production

# Install security updates
RUN apk upgrade --no-cache && \
    apk add --no-cache dumb-init

# Install pnpm for production dependency management
RUN npm install -g pnpm@10.19.0

# Create app directory and non-root user
WORKDIR /app
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001 -G nodejs

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install production dependencies only (skip prepare scripts)
RUN NODE_ENV=production pnpm install --prod --frozen-lockfile --ignore-scripts && \
    pnpm store prune && \
    npm cache clean --force && \
    rm -rf ~/.pnpm-store

# Copy built application from builder stage
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist

# Copy Prisma schema and try to copy generated client
COPY --chown=nestjs:nodejs prisma ./prisma

# Install prisma temporarily for client generation in production
RUN npm install -g prisma@6.19.0

# Generate Prisma client in production environment
RUN npx prisma generate

# Set proper ownership for all application files
RUN chown -R nestjs:nodejs /app

# Remove package managers from production image for security
RUN npm uninstall -g pnpm prisma && \
    rm -rf /usr/local/lib/node_modules/pnpm && \
    rm -rf /usr/local/lib/node_modules/npm && \
    rm -rf /usr/local/lib/node_modules/prisma

# Switch to non-root user
USER nestjs

# Expose application port
EXPOSE 3000

# Add health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD node -e " \
    const http = require('http'); \
    const options = { hostname: 'localhost', port: 3000, path: '/health', timeout: 5000 }; \
    const req = http.request(options, (res) => { \
      process.exit(res.statusCode === 200 ? 0 : 1); \
    }); \
    req.on('error', () => process.exit(1)); \
    req.end();" || exit 1

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["node", "dist/main.js"]