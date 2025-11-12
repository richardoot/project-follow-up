# Performance Tuning Guide

## Overview

This guide provides comprehensive performance optimization strategies for the Task Management Foundation API, covering build performance, runtime optimization, Docker efficiency, and monitoring techniques.

## Table of Contents

1. [Performance Targets](#performance-targets)
2. [Build Performance](#build-performance)
3. [Runtime Optimization](#runtime-optimization)
4. [Docker Performance](#docker-performance)
5. [Database Optimization](#database-optimization)
6. [Memory Management](#memory-management)
7. [Network Performance](#network-performance)
8. [Monitoring & Profiling](#monitoring--profiling)
9. [Load Testing](#load-testing)
10. [Performance Checklist](#performance-checklist)

---

## Performance Targets

### Baseline Performance Metrics

| Metric            | Target       | Good         | Acceptable   | Action Required |
| ----------------- | ------------ | ------------ | ------------ | --------------- |
| Build Time        | < 2 minutes  | < 1 minute   | < 3 minutes  | > 3 minutes     |
| Docker Build      | < 5 minutes  | < 3 minutes  | < 7 minutes  | > 7 minutes     |
| Container Startup | < 30 seconds | < 15 seconds | < 45 seconds | > 45 seconds    |
| Image Size        | < 200MB      | < 150MB      | < 250MB      | > 250MB         |
| Memory Usage      | < 512MB      | < 300MB      | < 700MB      | > 700MB         |
| Response Time     | < 100ms      | < 50ms       | < 200ms      | > 200ms         |

### Monitoring Commands

```bash
# Quick performance check
./scripts/phase3-validation.sh

# Individual performance tests
time pnpm run build                    # Build time
time docker build -t test .           # Docker build time
docker images followup-backend --format "{{.Size}}"  # Image size
docker stats --no-stream backend      # Resource usage
curl -w "%{time_total}" http://localhost:3000/health  # Response time
```

---

## Build Performance

### TypeScript Build Optimization

**Optimize tsconfig.json:**

```json
{
  "compilerOptions": {
    "target": "ES2021",
    "module": "commonjs",
    "incremental": true,
    "tsBuildInfoFile": "./tsconfig.tsbuildinfo",
    "skipLibCheck": true,
    "strict": true,
    "esModuleInterop": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  },
  "exclude": ["node_modules", "dist", "test"]
}
```

**Build Performance Commands:**

```bash
# Clean build performance test
pnpm run clean
time pnpm run build

# Incremental build test
touch src/main.ts
time pnpm run build

# Production build optimization
time NODE_ENV=production pnpm run build:prod
```

### Package Manager Optimization

**pnpm Configuration (.npmrc):**

```ini
# Performance optimizations
store-dir=~/.pnpm-store
shared-workspace-lockfile=true
shamefully-hoist=false
strict-peer-dependencies=false

# Build optimizations
node-version=18.17.0
engine-strict=true
```

**Dependency Management:**

```bash
# Optimize dependency installation
pnpm install --frozen-lockfile --prefer-offline

# Clean package manager cache
pnpm store prune
npm cache clean --force

# Analyze dependency sizes
npx bundle-phobia-cli

# Check for duplicate dependencies
npx depcheck
```

### Build Cache Optimization

**Enable Build Caching:**

```bash
# Use TypeScript incremental builds
echo '{"compilerOptions": {"incremental": true}}' > tsconfig.build.json

# Leverage pnpm cache
export PNPM_HOME="$HOME/.pnpm"
pnpm config set store-dir ~/.pnpm-store

# NestJS build cache
pnpm run build --webpack-config webpack.config.js
```

**Cache Management:**

```bash
# Clear all caches for fresh build
pnpm run clean
rm -rf node_modules/.cache
rm -rf .swc/cache
rm -f tsconfig.tsbuildinfo
```

---

## Runtime Optimization

### Application Performance

**NestJS Optimization:**

```typescript
// main.ts optimizations
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';

async function bootstrap() {
  // Use Fastify for better performance
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: false }), // Disable Fastify's logger if using custom
  );

  // Enable compression
  await app.register(import('@fastify/compress'), {
    encodings: ['gzip', 'deflate'],
  });

  // Set global prefix
  app.setGlobalPrefix('api');

  // Start server
  await app.listen(process.env.PORT || 3000, '0.0.0.0');
}
```

**Response Optimization:**

```typescript
// Use streaming for large responses
@Get('large-dataset')
@Header('Content-Type', 'application/json')
async getLargeDataset(@Res() res: FastifyReply) {
  const stream = this.dataService.getDataStream();
  return res.send(stream);
}

// Implement caching
@Get('cached-data')
@CacheKey('cached-data')
@CacheTTL(300) // 5 minutes
async getCachedData() {
  return this.expensiveOperation();
}
```

### Memory Optimization

**Node.js Memory Settings:**

```bash
# Set optimal memory settings
export NODE_OPTIONS="--max-old-space-size=512 --gc-interval=100"

# For production containers
NODE_OPTIONS="--max-old-space-size=256 --optimize-for-size"
```

**Memory Leak Detection:**

```bash
# Monitor memory usage
node --inspect=0.0.0.0:9229 dist/main

# Memory profiling
node --prof dist/main
node --prof-process isolate-*.log > processed.txt

# Check for memory leaks
npm install -g clinic
clinic doctor -- node dist/main
```

### CPU Optimization

**Process Optimization:**

```bash
# Set CPU affinity (Linux)
taskset -c 0,1 node dist/main

# Monitor CPU usage
top -p $(pgrep node)
htop -p $(pgrep node)

# Profile CPU usage
node --cpu-prof dist/main
```

---

## Docker Performance

### Multi-Stage Build Optimization

**Optimized Dockerfile:**

```dockerfile
# Build stage optimization
FROM node:18-alpine AS builder

# Use build mount for package manager cache
RUN --mount=type=cache,target=/root/.pnpm-store \
    pnpm install --frozen-lockfile

# Use multi-stage for minimal production image
FROM node:18-alpine AS production

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Production optimizations
WORKDIR /app
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules

# Use dumb-init
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main"]
```

### Docker Build Performance

**Build Optimization Commands:**

```bash
# Use BuildKit for better performance
export DOCKER_BUILDKIT=1
docker build --progress=plain .

# Use build cache
docker build --cache-from followup-backend:latest .

# Build with specific target
docker build --target production -t followup-backend:prod .

# Parallel builds
docker build --build-arg BUILDKIT_INLINE_CACHE=1 .
```

**Docker Build Cache:**

```bash
# Enable Docker layer caching
docker build --cache-from followup-backend:cache .

# Use registry cache
docker build --cache-from myregistry.com/followup-backend:cache .

# Multi-platform cache
docker buildx create --use
docker buildx build --cache-from type=registry,ref=myregistry.com/cache .
```

### Container Runtime Performance

**Resource Limits:**

```yaml
# docker-compose.yml optimizations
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
    # Use init for proper signal handling
    init: true
    # Optimize shared memory
    shm_size: 64M
```

**Container Monitoring:**

```bash
# Monitor container performance
docker stats --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.PIDs}}"

# Container resource inspection
docker inspect backend | jq '.HostConfig.Memory'

# Process monitoring inside container
docker exec backend ps aux --sort=-%cpu,-%mem
```

---

## Database Optimization

### PostgreSQL Performance Tuning

**Database Configuration:**

```sql
-- Optimize PostgreSQL settings
-- In postgresql.conf or via environment variables

-- Memory settings
shared_buffers = 128MB
effective_cache_size = 512MB
work_mem = 4MB

-- Connection settings
max_connections = 100
shared_preload_libraries = 'pg_stat_statements'

-- Performance settings
checkpoint_completion_target = 0.7
wal_buffers = 16MB
```

### Prisma Optimization

**Connection Pool Optimization:**

```javascript
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  // Connection pool settings
  // postgresql://user:password@host:port/database?connection_limit=10&pool_timeout=20
}
```

**Query Optimization:**

```typescript
// Optimize queries with select
const users = await this.prisma.user.findMany({
  select: {
    id: true,
    email: true,
    name: true,
    // Don't select unnecessary fields
  },
  take: 10, // Limit results
});

// Use pagination for large datasets
const users = await this.prisma.user.findMany({
  skip: page * pageSize,
  take: pageSize,
  orderBy: { createdAt: 'desc' },
});

// Use indexes for common queries
// In migration file:
CREATE INDEX CONCURRENTLY idx_user_email ON "User"(email);
CREATE INDEX CONCURRENTLY idx_user_created_at ON "User"(created_at);
```

### Database Monitoring

```bash
# Monitor database performance
docker exec postgres psql -U followup_user -d FollowUp -c "
  SELECT
    query,
    calls,
    total_time,
    mean_time
  FROM pg_stat_statements
  ORDER BY total_time DESC
  LIMIT 10;
"

# Check connection usage
docker exec postgres psql -U followup_user -d FollowUp -c "
  SELECT count(*) as connections, state
  FROM pg_stat_activity
  GROUP BY state;
"

# Database size monitoring
docker exec postgres psql -U followup_user -d FollowUp -c "
  SELECT
    pg_size_pretty(pg_database_size('FollowUp')) as size;
"
```

---

## Memory Management

### Memory Profiling

**Node.js Memory Analysis:**

```bash
# Generate heap snapshots
node --inspect dist/main
# Connect Chrome DevTools and take heap snapshots

# Memory usage monitoring
process.memoryUsage()
// Returns: { rss, heapTotal, heapUsed, external, arrayBuffers }

# Track memory over time
setInterval(() => {
  const used = process.memoryUsage();
  console.log(`Memory usage: ${Math.round(used.heapUsed / 1024 / 1024 * 100) / 100} MB`);
}, 30000);
```

### Memory Optimization Strategies

**Application Level:**

```typescript
// Implement object pooling for frequently created objects
class ObjectPool {
  private pool: any[] = [];

  acquire() {
    return this.pool.pop() || this.create();
  }

  release(obj: any) {
    this.reset(obj);
    this.pool.push(obj);
  }
}

// Use streaming for large data processing
async function* processLargeDataset() {
  const stream = fs.createReadStream('large-file.json');
  const parser = JSONStream.parse('*');

  for await (const item of stream.pipe(parser)) {
    yield processItem(item);
  }
}

// Implement proper cleanup
class ResourceManager {
  private resources: Map<string, any> = new Map();

  cleanup() {
    for (const resource of this.resources.values()) {
      if (resource.close) resource.close();
    }
    this.resources.clear();
  }
}
```

### Container Memory Optimization

```yaml
# docker-compose.yml memory settings
services:
  backend:
    deploy:
      resources:
        limits:
          memory: 512M
        reservations:
          memory: 256M
    # Memory optimization environment variables
    environment:
      - NODE_OPTIONS=--max-old-space-size=256
      - UV_THREADPOOL_SIZE=4
```

---

## Network Performance

### HTTP Optimization

**Response Compression:**

```typescript
// Enable compression in main.ts
import * as compression from 'compression';

app.use(
  compression({
    filter: (req, res) => {
      return compression.filter(req, res);
    },
    threshold: 1024, // Only compress responses > 1KB
  }),
);
```

**Connection Optimization:**

```typescript
// Fastify HTTP/2 support
const app = await NestFactory.create<NestFastifyApplication>(
  AppModule,
  new FastifyAdapter({
    http2: true,
    https: {
      key: fs.readFileSync('path/to/key.pem'),
      cert: fs.readFileSync('path/to/cert.pem'),
    },
  }),
);

// Keep-alive optimization
app.use((req, res, next) => {
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Keep-Alive', 'timeout=5, max=1000');
  next();
});
```

### Docker Network Optimization

```yaml
# Optimize Docker networking
networks:
  followup-network:
    driver: bridge
    driver_opts:
      com.docker.network.driver.mtu: 1450
    ipam:
      config:
        - subnet: 172.20.0.0/16
```

### Network Monitoring

```bash
# Monitor network performance
docker exec backend ss -tuln
docker exec backend netstat -i

# Network latency testing
docker exec backend ping -c 4 postgres

# Bandwidth monitoring
docker exec backend iftop -i eth0
```

---

## Monitoring & Profiling

### Application Monitoring

**Performance Metrics Collection:**

```typescript
// Custom metrics collection
class PerformanceMonitor {
  private metrics = new Map();

  startTimer(operation: string) {
    this.metrics.set(operation, Date.now());
  }

  endTimer(operation: string) {
    const start = this.metrics.get(operation);
    const duration = Date.now() - start;
    console.log(`${operation}: ${duration}ms`);
    this.metrics.delete(operation);
  }
}

// Request timing middleware
export function TimingMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path}: ${duration}ms`);
  });

  next();
}
```

### System Monitoring

**Continuous Monitoring Commands:**

```bash
# System performance monitoring
watch -n 5 'docker stats --no-stream'

# Application logs monitoring
docker-compose logs -f backend | grep -E "(ERROR|WARN|SLOW)"

# Resource monitoring
watch -n 10 'curl -s http://localhost:3000/health | jq .'

# Custom monitoring script
while true; do
  echo "$(date): $(curl -s -w "%{time_total}" http://localhost:3000/health)"
  sleep 30
done
```

### Performance Profiling

**CPU Profiling:**

```bash
# Generate CPU profile
node --cpu-prof --cpu-prof-dir=./profiles dist/main

# Analyze profiles
node --cpu-prof-process isolate-*.log > cpu-profile.txt
```

**Memory Profiling:**

```bash
# Generate heap profile
node --heap-prof --heap-prof-dir=./profiles dist/main

# Memory leak detection
node --trace-gc dist/main 2>&1 | grep "GC"
```

---

## Load Testing

### Basic Load Testing

**Using curl for simple tests:**

```bash
# Simple load test
for i in {1..100}; do
  curl -s http://localhost:3000/health &
done
wait

# Timed load test
time for i in {1..100}; do
  curl -s http://localhost:3000/health >/dev/null
done
```

### Advanced Load Testing

**Using Artillery.js:**

```yaml
# load-test.yml
config:
  target: 'http://localhost:3000'
  phases:
    - duration: 60
      arrivalRate: 10
    - duration: 120
      arrivalRate: 20
  defaults:
    headers:
      content-type: 'application/json'

scenarios:
  - name: 'Health check'
    weight: 50
    requests:
      - get:
          url: '/health'

  - name: 'API endpoints'
    weight: 50
    requests:
      - get:
          url: '/api/users'
```

```bash
# Install and run Artillery
npm install -g artillery
artillery run load-test.yml
```

### Performance Testing Script

```bash
#!/bin/bash
# performance-test.sh

echo "Starting performance testing..."

# Start services
docker-compose up -d

# Wait for startup
sleep 30

# Run load tests
echo "Running health endpoint load test..."
artillery quick --count 100 --num 10 http://localhost:3000/health

echo "Running API load test..."
artillery quick --count 200 --num 20 http://localhost:3000/api/users

# Monitor during test
echo "Resource usage during test:"
docker stats --no-stream backend

echo "Performance test completed."
```

---

## Performance Checklist

### Build Performance ✓

- [ ] TypeScript incremental builds enabled
- [ ] Build cache optimization configured
- [ ] Dependency management optimized
- [ ] Build time < 2 minutes target met
- [ ] Production build optimization enabled

### Runtime Performance ✓

- [ ] Fastify adapter configured
- [ ] Response compression enabled
- [ ] Memory limits set appropriately
- [ ] CPU optimization applied
- [ ] Response time < 100ms average

### Docker Performance ✓

- [ ] Multi-stage build optimized
- [ ] Image size < 200MB
- [ ] Container startup time < 30 seconds
- [ ] Resource limits configured
- [ ] Build cache enabled

### Database Performance ✓

- [ ] Connection pooling optimized
- [ ] Query optimization implemented
- [ ] Database indexes created
- [ ] Connection monitoring enabled
- [ ] Query performance monitored

### Memory Management ✓

- [ ] Memory limits set
- [ ] Memory leak detection enabled
- [ ] Object pooling implemented where needed
- [ ] Garbage collection optimized
- [ ] Memory usage < 512MB target met

### Monitoring ✓

- [ ] Performance metrics collection enabled
- [ ] Real-time monitoring configured
- [ ] Load testing implemented
- [ ] Profiling tools available
- [ ] Alert thresholds defined

---

## Conclusion

This performance tuning guide provides comprehensive strategies for optimizing every aspect of the Task Management Foundation API. Regular monitoring and profiling should be conducted to maintain optimal performance as the application grows.

Key recommendations:

1. **Monitor continuously** - Set up automated performance monitoring
2. **Profile regularly** - Use profiling tools to identify bottlenecks
3. **Test under load** - Regular load testing to validate performance
4. **Optimize incrementally** - Make small, measurable improvements
5. **Document baselines** - Track performance metrics over time

For specific performance issues, refer to the troubleshooting guide and use the provided monitoring commands to identify root causes.
