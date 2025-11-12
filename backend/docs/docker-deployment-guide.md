# Docker Deployment Guide

## Overview

This guide provides comprehensive instructions for deploying the Task Management Foundation API using Docker and Docker Compose. The application uses a multi-stage Docker architecture optimized for both development and production environments.

## Table of Contents

1. [Quick Start](#quick-start)
2. [Architecture Overview](#architecture-overview)
3. [Environment Configuration](#environment-configuration)
4. [Development Deployment](#development-deployment)
5. [Production Deployment](#production-deployment)
6. [Service Management](#service-management)
7. [Monitoring & Health Checks](#monitoring--health-checks)
8. [Performance Optimization](#performance-optimization)
9. [Security Configuration](#security-configuration)
10. [Backup & Recovery](#backup--recovery)
11. [Troubleshooting](#troubleshooting)

---

## Quick Start

### Prerequisites

Ensure you have the following installed:

```bash
# Check prerequisites
docker --version          # Should be 20.10+
docker-compose --version  # Should be 1.29+
git --version             # Any recent version
curl --version            # For health checks
```

### Instant Deployment

```bash
# Clone and deploy in one command
git clone <repository-url>
cd backend
docker-compose up -d

# Verify deployment
curl http://localhost:3000/health
```

This will:

- Build optimized Docker images
- Start PostgreSQL database
- Deploy backend API
- Run health checks
- Enable monitoring

---

## Architecture Overview

### Multi-Stage Docker Build

The application uses a sophisticated multi-stage build process:

```dockerfile
# Stage 1: Builder
FROM node:18-alpine AS builder
# - Full development environment
# - Build dependencies installation
# - Source compilation
# - Prisma client generation

# Stage 2: Production
FROM node:18-alpine AS production
# - Minimal runtime environment
# - Production dependencies only
# - Security hardening
# - Health monitoring
```

### Container Architecture

```
┌─────────────────────────────────────────────┐
│                Docker Stack                 │
├─────────────────┬───────────────────────────┤
│   PostgreSQL    │      Backend API          │
│   Container     │      Container            │
│                 │                           │
│   Port: 5432    │      Port: 3000           │
│   Volume: DB    │      Health: /health      │
│   User: postgres│      User: nestjs         │
└─────────────────┴───────────────────────────┘
                  │
            followup-network
```

### Service Configuration

| Service     | Purpose         | Port | Health Check     |
| ----------- | --------------- | ---- | ---------------- |
| postgres    | Database        | 5432 | pg_isready       |
| backend     | API             | 3000 | /health endpoint |
| backend-dev | Development API | 3001 | /health endpoint |

---

## Environment Configuration

### Production Environment

Default production configuration in `docker-compose.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: FollowUp
      POSTGRES_USER: followup_user
      POSTGRES_PASSWORD: followup_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U followup_user -d FollowUp']
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: .
      target: production
    environment:
      DATABASE_URL: postgresql://followup_user:followup_password@postgres:5432/FollowUp
      NODE_ENV: production
      PORT: 3000
    depends_on:
      postgres:
        condition: service_healthy
    healthcheck:
      test:
        [
          'CMD',
          'node',
          '-e',
          "require('http').get('http://localhost:3000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })",
        ]
      interval: 30s
      timeout: 10s
      retries: 3
```

### Custom Environment Variables

Create `.env` file for custom configuration:

```env
# Database Configuration
POSTGRES_DB=FollowUp
POSTGRES_USER=followup_user
POSTGRES_PASSWORD=your_secure_password

# Application Configuration
NODE_ENV=production
PORT=3000
CORS_ORIGIN=*

# Security (optional)
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=24h

# Application Info
APP_NAME="Task Management Foundation API"
APP_VERSION=1.0.0
```

### Environment Override

Use docker-compose override for environment-specific settings:

```yaml
# docker-compose.override.yml
version: '3.8'

services:
  backend:
    environment:
      - DATABASE_URL=postgresql://custom_user:custom_pass@postgres:5432/CustomDB
      - NODE_ENV=staging
      - DEBUG=app:*
    ports:
      - '3001:3000' # Custom port mapping
```

---

## Development Deployment

### Development Mode with Live Reloading

```bash
# Start development environment
docker-compose --profile dev up -d backend-dev

# Access development API
curl http://localhost:3001/health

# View logs with live updates
docker-compose logs -f backend-dev
```

### Development Configuration

The development service includes:

- **Live reloading** via volume mounts
- **Debug capabilities** with source maps
- **Development dependencies** for tooling
- **Extended logging** for debugging

```yaml
backend-dev:
  build:
    context: .
    target: builder # Uses builder stage for dev tools
  environment:
    NODE_ENV: development
    PORT: 3000
  volumes:
    - .:/app # Live code reloading
    - /app/node_modules # Preserve container node_modules
  command: pnpm start:dev
  profiles:
    - dev
```

### Development Workflow

```bash
# 1. Start development stack
docker-compose --profile dev up -d

# 2. Make code changes (auto-reload enabled)
echo "console.log('Updated!');" >> src/main.ts

# 3. Test changes
curl http://localhost:3001/health

# 4. Run tests in container
docker-compose exec backend-dev pnpm test

# 5. Build and test production image
docker-compose up --build -d backend
```

---

## Production Deployment

### Standard Production Deployment

```bash
# Deploy production stack
docker-compose up -d

# Verify all services are healthy
docker-compose ps

# Check service logs
docker-compose logs backend

# Test API endpoints
curl http://localhost:3000/health
curl http://localhost:3000/api/users
```

### Production Optimization

The production deployment includes:

1. **Optimized Image Size**: ~150-180MB final image
2. **Security Hardening**: Non-root user execution
3. **Performance Tuning**: Minimal runtime dependencies
4. **Health Monitoring**: Built-in health checks
5. **Resource Limits**: Memory and CPU constraints

### Production Checklist

- [ ] Environment variables configured
- [ ] Database credentials secured
- [ ] Health checks passing
- [ ] Logging configured
- [ ] Backup strategy in place
- [ ] Monitoring enabled
- [ ] Security scan completed

### Scaling Production Deployment

```bash
# Scale backend services
docker-compose up -d --scale backend=3

# Load balancer configuration (nginx example)
upstream backend {
    server localhost:3000;
    server localhost:3001;
    server localhost:3002;
}
```

---

## Service Management

### Basic Service Operations

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Restart specific service
docker-compose restart backend

# View service status
docker-compose ps

# View resource usage
docker stats
```

### Service Logs

```bash
# View all logs
docker-compose logs

# Follow logs in real-time
docker-compose logs -f

# View specific service logs
docker-compose logs backend
docker-compose logs postgres

# View recent logs with timestamps
docker-compose logs --tail=100 -t backend
```

### Container Management

```bash
# Execute commands in running container
docker-compose exec backend /bin/sh
docker-compose exec postgres psql -U followup_user -d FollowUp

# Run one-time commands
docker-compose run --rm backend pnpm test
docker-compose run --rm backend pnpm run db:migrate

# Copy files to/from container
docker cp file.txt backend:/app/
docker cp backend:/app/logs/ ./local-logs/
```

### Service Updates

```bash
# Update with new image build
docker-compose up -d --build backend

# Update specific service
docker-compose pull postgres
docker-compose up -d postgres

# Rolling update (zero downtime)
docker-compose up -d --no-deps --build backend
```

---

## Monitoring & Health Checks

### Built-in Health Checks

The application includes comprehensive health monitoring:

```bash
# API Health Check
curl http://localhost:3000/health
# Returns: {"status":"ok","info":{"app":"ok","database":"ok"}}

# Container Health Check
docker inspect backend | grep Health -A 10

# Service Health Status
docker-compose ps
```

### Health Endpoints

| Endpoint        | Purpose               | Response      |
| --------------- | --------------------- | ------------- |
| `/health`       | Overall system health | JSON status   |
| `/health/ready` | Readiness probe       | Simple status |
| `/health/live`  | Liveness probe        | Uptime info   |

### Monitoring Commands

```bash
# Real-time resource monitoring
docker stats --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}"

# Container process monitoring
docker-compose exec backend ps aux

# Network monitoring
docker network ls
docker network inspect followup_followup-network

# Volume monitoring
docker volume ls
docker system df
```

### Log Monitoring

```bash
# Structured log monitoring
docker-compose logs backend | grep ERROR
docker-compose logs backend | grep -E "(ERROR|WARN|FATAL)"

# Performance monitoring
docker-compose logs backend | grep "Response time"

# Access log monitoring
docker-compose logs backend | grep "HTTP"
```

---

## Performance Optimization

### Image Optimization

The Docker images are optimized for performance:

```dockerfile
# Multi-stage build reduces image size
FROM node:18-alpine AS builder
# ... build stage

FROM node:18-alpine AS production
# Only production dependencies
RUN pnpm install --prod --frozen-lockfile
# Remove package managers
RUN npm uninstall -g pnpm npm
```

### Runtime Optimization

```yaml
# Resource limits in docker-compose.yml
services:
  backend:
    deploy:
      resources:
        limits:
          memory: 512M
          cpus: '0.5'
        reservations:
          memory: 256M
          cpus: '0.25'
```

### Performance Monitoring

```bash
# Monitor performance metrics
docker stats backend

# Application performance
curl -w "%{time_total}" http://localhost:3000/health

# Database performance
docker-compose exec postgres pg_stat_activity

# Run performance tests
./scripts/phase3-validation.sh
```

### Optimization Tips

1. **Use .dockerignore** to reduce build context
2. **Layer caching** for faster builds
3. **Multi-stage builds** for smaller images
4. **Health check optimization** for faster startup
5. **Resource limits** to prevent resource exhaustion

---

## Security Configuration

### Container Security

The application implements security best practices:

```dockerfile
# Non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

# Set ownership and switch user
COPY --chown=nestjs:nodejs . .
USER nestjs

# Remove unnecessary packages
RUN npm uninstall -g pnpm npm
```

### Network Security

```yaml
# Isolated network
networks:
  followup-network:
    driver: bridge

# Service isolation
services:
  backend:
    networks:
      - followup-network
```

### Environment Security

```bash
# Secure environment variables
export DATABASE_URL="postgresql://user:$(cat /run/secrets/db_password)@postgres:5432/db"

# Use Docker secrets for production
secrets:
  db_password:
    file: ./secrets/db_password.txt
```

### Security Validation

```bash
# Check running user
docker-compose exec backend id

# Scan for vulnerabilities
docker scout quickview followup-backend

# Security audit
pnpm audit
docker-compose exec backend pnpm audit

# Network security
docker network inspect followup_followup-network
```

---

## Backup & Recovery

### Database Backup

```bash
# Create database backup
docker-compose exec postgres pg_dump -U followup_user FollowUp > backup_$(date +%Y%m%d).sql

# Backup with compression
docker-compose exec postgres pg_dump -U followup_user -Z 9 FollowUp > backup_$(date +%Y%m%d).sql.gz

# Automated backup script
./scripts/backup-database.sh
```

### Volume Backup

```bash
# Backup Docker volumes
docker run --rm -v followup_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres_backup.tar.gz /data

# Restore volume
docker run --rm -v followup_postgres_data:/data -v $(pwd):/backup alpine tar xzf /backup/postgres_backup.tar.gz -C /
```

### Application Backup

```bash
# Backup application configuration
cp docker-compose.yml docker-compose.yml.backup
cp .env .env.backup

# Backup custom configurations
tar czf config_backup.tar.gz docker-compose.yml .env docs/ scripts/
```

### Recovery Procedures

```bash
# Database recovery
docker-compose exec postgres psql -U followup_user FollowUp < backup_20241107.sql

# Complete environment recovery
docker-compose down -v
docker volume create followup_postgres_data
# Restore volume backup
docker-compose up -d
```

---

## Troubleshooting

### Quick Diagnostics

```bash
# Check all services
docker-compose ps

# Check service health
curl http://localhost:3000/health

# Check logs for errors
docker-compose logs backend | grep ERROR

# Check resource usage
docker stats
```

### Common Issues

1. **Port conflicts**:

   ```bash
   # Check port usage
   lsof -ti:3000

   # Kill conflicting processes
   lsof -ti:3000 | xargs kill
   ```

2. **Database connection issues**:

   ```bash
   # Test database connectivity
   docker-compose exec postgres pg_isready

   # Check database logs
   docker-compose logs postgres
   ```

3. **Image build failures**:

   ```bash
   # Clean Docker cache
   docker system prune -f

   # Rebuild without cache
   docker-compose build --no-cache
   ```

4. **Service startup failures**:

   ```bash
   # Check service dependencies
   docker-compose config --services

   # Start services individually
   docker-compose up postgres
   docker-compose up backend
   ```

### Advanced Troubleshooting

```bash
# Debug container internals
docker-compose exec backend /bin/sh

# Check environment variables
docker-compose exec backend env

# Network debugging
docker-compose exec backend ping postgres
docker-compose exec backend nc -zv postgres 5432

# File system debugging
docker-compose exec backend ls -la /app
docker-compose exec backend df -h
```

### Recovery Commands

```bash
# Reset everything
docker-compose down -v
docker system prune -f
docker-compose up -d

# Service-specific reset
docker-compose stop backend
docker-compose rm backend
docker-compose up -d backend
```

---

## Best Practices

### Development Best Practices

1. **Use profiles** for different environments
2. **Mount volumes** for live code reloading
3. **Use override files** for local customization
4. **Monitor resource usage** during development
5. **Test both dev and prod builds** regularly

### Production Best Practices

1. **Use specific image tags** instead of `latest`
2. **Set resource limits** for all containers
3. **Implement health checks** for all services
4. **Use secrets management** for sensitive data
5. **Monitor logs and metrics** continuously
6. **Regular security updates** for base images
7. **Backup strategy** with automated testing

### Security Best Practices

1. **Run containers as non-root**
2. **Use minimal base images** (Alpine Linux)
3. **Scan images** for vulnerabilities
4. **Limit network exposure** with proper networking
5. **Use environment variables** for configuration
6. **Regular dependency updates**

---

This guide provides comprehensive coverage of Docker deployment for the Task Management Foundation API. For additional help, refer to the troubleshooting guide and run the validation scripts to ensure proper deployment.
