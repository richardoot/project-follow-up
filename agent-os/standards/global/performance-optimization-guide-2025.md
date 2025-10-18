# Comprehensive Performance Optimization Guide for 2025

## Table of Contents
1. [Backend Performance (Node.js/NestJS)](#backend-performance)
2. [Frontend Performance (Vue.js)](#frontend-performance)
3. [Database Performance (MongoDB)](#database-performance)
4. [Infrastructure & Monitoring](#infrastructure-monitoring)

---

## Backend Performance (Node.js/NestJS) {#backend-performance}

### 1. Event Loop Optimization and Non-blocking Patterns

#### Understanding Event Loop Impact
The event loop efficiency directly affects response time, CPU/memory usage, and request throughput. In 2025, maintaining sub-100ms response times is critical for user experience.

**Best Practices:**
```javascript
// ❌ Bad: Blocking operation
function heavyComputation() {
  let result = 0;
  for (let i = 0; i < 10000000; i++) {
    result += Math.random();
  }
  return result;
}

// ✅ Good: Non-blocking with Worker Threads
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';

if (isMainThread) {
  function heavyComputationAsync(data) {
    return new Promise((resolve, reject) => {
      const worker = new Worker(__filename, { workerData: data });
      worker.on('message', resolve);
      worker.on('error', reject);
    });
  }
} else {
  // Worker thread code
  let result = 0;
  for (let i = 0; i < workerData.iterations; i++) {
    result += Math.random();
  }
  parentPort.postMessage(result);
}
```

**Parallel Async Operations:**
```javascript
// ❌ Bad: Sequential operations
const userProfile = await getUserProfile(userId);
const userPreferences = await getUserPreferences(userId);
const userActivity = await getUserActivity(userId);

// ✅ Good: Parallel operations (3x faster)
const [userProfile, userPreferences, userActivity] = await Promise.all([
  getUserProfile(userId),
  getUserPreferences(userId),
  getUserActivity(userId)
]);
```

**Performance Impact:** Parallel operations can reduce response time from 300ms to 100ms for multi-data fetching scenarios.

### 2. Memory Management and Garbage Collection

#### Memory Leak Prevention
```javascript
// ❌ Bad: Memory leaks
class BadService {
  private listeners = new Map();
  
  addListener(event, callback) {
    // Never removes listeners - memory leak!
    this.listeners.set(event, callback);
  }
}

// ✅ Good: Proper cleanup
class GoodService {
  private listeners = new WeakMap();
  
  addListener(event, callback) {
    this.listeners.set(event, callback);
  }
  
  removeListener(event) {
    this.listeners.delete(event);
  }
  
  // Cleanup on service destruction
  onModuleDestroy() {
    this.listeners.clear();
  }
}
```

#### Advanced Memory Optimization
```javascript
// Use Maps/Sets instead of plain objects for better memory management
const cache = new Map(); // Better than {}
const uniqueUsers = new Set(); // Better than []

// Weak references for temporary data
const temporaryData = new WeakMap();
const userSessions = new WeakSet();

// Proper event listener cleanup
class EventManager {
  constructor() {
    this.listeners = new Map();
  }
  
  addListener(emitter, event, handler) {
    emitter.on(event, handler);
    
    // Track for cleanup
    if (!this.listeners.has(emitter)) {
      this.listeners.set(emitter, new Map());
    }
    this.listeners.get(emitter).set(event, handler);
  }
  
  cleanup() {
    for (const [emitter, events] of this.listeners) {
      for (const [event, handler] of events) {
        emitter.removeListener(event, handler);
      }
    }
    this.listeners.clear();
  }
}
```

**Memory Monitoring:**
```javascript
// Monitor memory usage
function logMemoryUsage() {
  const memUsage = process.memoryUsage();
  console.log({
    heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)} MB`,
    heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)} MB`,
    external: `${Math.round(memUsage.external / 1024 / 1024)} MB`,
    rss: `${Math.round(memUsage.rss / 1024 / 1024)} MB`
  });
}

// Keep heap usage under 1GB for optimal performance
setInterval(logMemoryUsage, 30000);
```

### 3. Database Query Optimization and Connection Pooling

#### Connection Pooling Configuration
```javascript
// MongoDB with optimized connection pooling
import { MongoClient } from 'mongodb';

const client = new MongoClient(connectionString, {
  maxPoolSize: 50,        // Maximum connections in pool
  minPoolSize: 5,         // Minimum connections maintained
  maxIdleTimeMS: 30000,   // Close connections after 30s idle
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  bufferMaxEntries: 0,    // Disable mongoose buffering
  bufferCommands: false
});

// PostgreSQL with connection pooling
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 100,              // Maximum pool size
  min: 10,               // Minimum pool size
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});
```

#### Query Optimization Patterns
```javascript
// ❌ Bad: N+1 query problem
async function getBadUserPosts(userIds) {
  const users = await User.find({ _id: { $in: userIds } });
  const results = [];
  
  for (const user of users) {
    const posts = await Post.find({ userId: user._id }); // N+1 problem!
    results.push({ user, posts });
  }
  return results;
}

// ✅ Good: Optimized with aggregation
async function getOptimizedUserPosts(userIds) {
  return await User.aggregate([
    { $match: { _id: { $in: userIds } } },
    {
      $lookup: {
        from: 'posts',
        localField: '_id',
        foreignField: 'userId',
        as: 'posts'
      }
    },
    {
      $project: {
        name: 1,
        email: 1,
        'posts.title': 1,
        'posts.createdAt': 1
      }
    }
  ]);
}
```

**Performance Impact:** Aggregation reduces query time from 2000ms (N+1) to 50ms (single query).

### 4. Caching Strategies (Redis, In-Memory, CDN)

#### Redis Caching Implementation
```javascript
import Redis from 'ioredis';

class CacheService {
  private redis: Redis;
  
  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST,
      port: process.env.REDIS_PORT,
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
      lazyConnect: true
    });
  }
  
  // Cache-aside pattern
  async get<T>(key: string, fallback: () => Promise<T>, ttl = 3600): Promise<T> {
    try {
      const cached = await this.redis.get(key);
      if (cached) {
        return JSON.parse(cached);
      }
      
      // Cache miss - fetch from source
      const data = await fallback();
      await this.redis.setex(key, ttl, JSON.stringify(data));
      return data;
    } catch (error) {
      console.error('Cache error:', error);
      return fallback(); // Fallback to source on cache failure
    }
  }
  
  // Write-through pattern
  async set<T>(key: string, data: T, ttl = 3600): Promise<void> {
    await this.redis.setex(key, ttl, JSON.stringify(data));
  }
  
  // Cache invalidation
  async invalidate(pattern: string): Promise<void> {
    const keys = await this.redis.keys(pattern);
    if (keys.length > 0) {
      await this.redis.del(...keys);
    }
  }
}

// Usage in service
@Injectable()
export class UserService {
  constructor(private cacheService: CacheService) {}
  
  async getUserProfile(userId: string) {
    return this.cacheService.get(
      `user:profile:${userId}`,
      () => this.userRepository.findById(userId),
      1800 // 30 minutes TTL
    );
  }
  
  async updateUserProfile(userId: string, data: any) {
    const updated = await this.userRepository.update(userId, data);
    
    // Invalidate related caches
    await this.cacheService.invalidate(`user:*:${userId}`);
    
    return updated;
  }
}
```

#### Multi-Level Caching Strategy
```javascript
class MultiLevelCache {
  constructor(
    private l1Cache: Map<string, any>,  // In-memory L1 cache
    private l2Cache: Redis,             // Redis L2 cache
    private maxL1Size = 1000
  ) {}
  
  async get<T>(key: string, fallback: () => Promise<T>): Promise<T> {
    // Check L1 cache first
    if (this.l1Cache.has(key)) {
      return this.l1Cache.get(key);
    }
    
    // Check L2 cache
    const l2Data = await this.l2Cache.get(key);
    if (l2Data) {
      const parsed = JSON.parse(l2Data);
      this.setL1(key, parsed);
      return parsed;
    }
    
    // Fetch from source
    const data = await fallback();
    await this.set(key, data);
    return data;
  }
  
  async set<T>(key: string, data: T, ttl = 3600): Promise<void> {
    // Set in both caches
    this.setL1(key, data);
    await this.l2Cache.setex(key, ttl, JSON.stringify(data));
  }
  
  private setL1<T>(key: string, data: T): void {
    if (this.l1Cache.size >= this.maxL1Size) {
      // LRU eviction - remove oldest entry
      const firstKey = this.l1Cache.keys().next().value;
      this.l1Cache.delete(firstKey);
    }
    this.l1Cache.set(key, data);
  }
}
```

### 5. API Response Optimization and Compression

#### Response Compression
```javascript
import compression from 'compression';
import { NestFactory } from '@nestjs/core';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable compression with optimal settings
  app.use(compression({
    level: 6,           // Compression level (1-9)
    threshold: 1024,    // Only compress responses > 1KB
    filter: (req, res) => {
      // Don't compress if client doesn't support it
      if (req.headers['x-no-compression']) return false;
      return compression.filter(req, res);
    }
  }));
  
  await app.listen(3000);
}
```

#### Response Optimization Patterns
```javascript
// ❌ Bad: Over-fetching data
@Get('/users')
async getUsers() {
  return this.userService.findAll(); // Returns all fields!
}

// ✅ Good: Field selection and pagination
@Get('/users')
async getUsers(
  @Query('page') page = 1,
  @Query('limit') limit = 20,
  @Query('fields') fields?: string
) {
  const skip = (page - 1) * limit;
  const selectedFields = fields ? fields.split(',') : ['id', 'name', 'email'];
  
  return this.userService.findMany({
    skip,
    limit,
    select: selectedFields
  });
}

// Streaming for large datasets
@Get('/users/export')
async exportUsers(@Res() response: Response) {
  response.setHeader('Content-Type', 'application/json');
  response.write('[');
  
  let first = true;
  const stream = this.userService.createReadStream();
  
  for await (const user of stream) {
    if (!first) response.write(',');
    response.write(JSON.stringify(user));
    first = false;
  }
  
  response.write(']');
  response.end();
}
```

### 6. Microservices Performance Patterns

#### Service Communication Optimization
```javascript
// HTTP/2 client for service-to-service communication
import http2 from 'http2';

class ServiceClient {
  private session: http2.ClientHttp2Session;
  
  constructor(serviceUrl: string) {
    this.session = http2.connect(serviceUrl);
  }
  
  async makeRequest(path: string, data?: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const headers = {
        ':method': data ? 'POST' : 'GET',
        ':path': path,
        'content-type': 'application/json'
      };
      
      const request = this.session.request(headers);
      
      let responseData = '';
      request.on('data', (chunk) => {
        responseData += chunk;
      });
      
      request.on('end', () => {
        resolve(JSON.parse(responseData));
      });
      
      request.on('error', reject);
      
      if (data) {
        request.write(JSON.stringify(data));
      }
      request.end();
    });
  }
}

// Circuit breaker pattern
class CircuitBreaker {
  private failures = 0;
  private state = 'CLOSED'; // CLOSED, OPEN, HALF_OPEN
  private nextAttempt = Date.now();
  
  constructor(
    private threshold = 5,
    private timeout = 60000,
    private resetTimeout = 30000
  ) {}
  
  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN' && Date.now() < this.nextAttempt) {
      throw new Error('Circuit breaker is OPEN');
    }
    
    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }
  
  private onSuccess(): void {
    this.failures = 0;
    this.state = 'CLOSED';
  }
  
  private onFailure(): void {
    this.failures++;
    if (this.failures >= this.threshold) {
      this.state = 'OPEN';
      this.nextAttempt = Date.now() + this.timeout;
    }
  }
}
```

### 7. Load Balancing and Horizontal Scaling

#### NestJS with Cluster Mode
```javascript
import cluster from 'cluster';
import { cpus } from 'os';

if (cluster.isPrimary) {
  const numWorkers = cpus().length;
  
  console.log(`Master ${process.pid} starting ${numWorkers} workers`);
  
  // Fork workers
  for (let i = 0; i < numWorkers; i++) {
    cluster.fork();
  }
  
  cluster.on('exit', (worker, code, signal) => {
    console.log(`Worker ${worker.process.pid} died`);
    cluster.fork(); // Restart worker
  });
} else {
  // Worker process
  import('./main').then(({ bootstrap }) => bootstrap());
}
```

#### Fastify Integration for Better Performance
```javascript
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: true })
  );
  
  // Fastify-specific optimizations
  await app.register(require('@fastify/compress'), {
    encodings: ['gzip', 'deflate']
  });
  
  await app.listen(3000, '0.0.0.0');
}
```

**Performance Impact:** Switching from Express to Fastify can improve throughput by 2-3x while reducing memory usage by 20-30%.

---

## Frontend Performance (Vue.js) {#frontend-performance}

### 1. Core Web Vitals Optimization (LCP, FID, CLS)

#### Largest Contentful Paint (LCP) Optimization
```vue
<!-- ❌ Bad: Large image without optimization -->
<template>
  <img src="/large-hero-image.jpg" alt="Hero" />
</template>

<!-- ✅ Good: Optimized image loading -->
<template>
  <picture>
    <!-- WebP for modern browsers -->
    <source srcset="/hero-800.webp 800w, /hero-1200.webp 1200w" type="image/webp">
    <!-- Fallback JPEG -->
    <img 
      src="/hero-800.jpg"
      srcset="/hero-800.jpg 800w, /hero-1200.jpg 1200w"
      sizes="(max-width: 768px) 800px, 1200px"
      alt="Hero"
      loading="eager"
      fetchpriority="high"
    />
  </picture>
</template>
```

#### Critical CSS Extraction
```javascript
// vite.config.js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  build: {
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          // Critical CSS in main chunk
          critical: ['./src/styles/critical.css'],
          // Non-critical CSS in separate chunks
          components: ['./src/styles/components.css']
        }
      }
    }
  }
});
```

#### Cumulative Layout Shift (CLS) Prevention
```vue
<template>
  <!-- ❌ Bad: No dimensions specified -->
  <img src="/image.jpg" alt="Dynamic content" />
  
  <!-- ✅ Good: Explicit dimensions to prevent layout shift -->
  <img 
    src="/image.jpg" 
    alt="Stable content"
    width="400"
    height="300"
    style="aspect-ratio: 4/3; object-fit: cover;"
  />
  
  <!-- Skeleton loading for dynamic content -->
  <div v-if="loading" class="skeleton" style="height: 200px;"></div>
  <div v-else>{{ dynamicContent }}</div>
</template>

<style>
.skeleton {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
}

@keyframes loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
```

### 2. Bundle Optimization and Code Splitting

#### Advanced Code Splitting
```javascript
// router/index.js - Route-based code splitting
import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('../views/Home.vue')
    },
    {
      path: '/dashboard',
      // Chunk naming for better debugging
      component: () => import(
        /* webpackChunkName: "dashboard" */ 
        '../views/Dashboard.vue'
      )
    },
    {
      path: '/admin',
      // Prefetch for likely navigation
      component: () => import(
        /* webpackChunkName: "admin" */
        /* webpackPrefetch: true */
        '../views/Admin.vue'
      )
    }
  ]
});
```

#### Component-Level Code Splitting
```vue
<script setup>
import { defineAsyncComponent, ref } from 'vue';

// Lazy load heavy components
const HeavyChart = defineAsyncComponent({
  loader: () => import('./HeavyChart.vue'),
  loadingComponent: () => h('div', 'Loading chart...'),
  errorComponent: () => h('div', 'Error loading chart'),
  delay: 200,
  timeout: 3000
});

// Conditional loading based on user interaction
const showChart = ref(false);
const ChartComponent = ref(null);

async function loadChart() {
  if (!ChartComponent.value) {
    ChartComponent.value = await import('./HeavyChart.vue');
  }
  showChart.value = true;
}
</script>

<template>
  <div>
    <button @click="loadChart">Show Chart</button>
    <Suspense v-if="showChart">
      <component :is="ChartComponent" />
      <template #fallback>
        <div>Loading chart...</div>
      </template>
    </Suspense>
  </div>
</template>
```

#### Bundle Analysis and Optimization
```javascript
// vite.config.js
import { defineConfig } from 'vite';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    vue(),
    // Bundle analyzer
    visualizer({
      filename: 'dist/stats.html',
      open: true,
      gzipSize: true
    })
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunk optimization
          vendor: ['vue', 'vue-router', 'pinia'],
          ui: ['@headlessui/vue', '@heroicons/vue'],
          utils: ['lodash-es', 'date-fns']
        }
      }
    }
  }
});
```

### 3. Image Optimization and Lazy Loading

#### Advanced Image Optimization
```vue
<script setup>
import { ref, onMounted } from 'vue';

const imageRef = ref(null);
const isIntersecting = ref(false);

onMounted(() => {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        isIntersecting.value = true;
        observer.disconnect();
      }
    },
    { rootMargin: '50px' }
  );
  
  if (imageRef.value) {
    observer.observe(imageRef.value);
  }
});
</script>

<template>
  <div ref="imageRef" class="image-container">
    <!-- Progressive loading: placeholder → low-res → high-res -->
    <img
      v-if="!isIntersecting"
      src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect width='100%25' height='100%25' fill='%23f0f0f0'/%3E%3C/svg%3E"
      alt="Loading..."
      class="placeholder"
    />
    <picture v-else>
      <source 
        srcset="/images/photo-400.avif 400w, /images/photo-800.avif 800w"
        type="image/avif"
      />
      <source 
        srcset="/images/photo-400.webp 400w, /images/photo-800.webp 800w"
        type="image/webp"
      />
      <img
        src="/images/photo-400.jpg"
        srcset="/images/photo-400.jpg 400w, /images/photo-800.jpg 800w"
        sizes="(max-width: 768px) 400px, 800px"
        alt="Optimized image"
        loading="lazy"
        decoding="async"
      />
    </picture>
  </div>
</template>
```

#### Image Processing Pipeline
```javascript
// Build-time image optimization
import { defineConfig } from 'vite';
import { imageOptimize } from 'vite-plugin-imagemin';

export default defineConfig({
  plugins: [
    imageOptimize({
      gifsicle: { optimizationLevel: 7 },
      mozjpeg: { quality: 80 },
      pngquant: { quality: [0.65, 0.8] },
      svgo: {
        plugins: [
          { name: 'removeViewBox', active: false },
          { name: 'removeEmptyAttrs', active: false }
        ]
      },
      webp: { quality: 75 },
      avif: { quality: 60 }
    })
  ]
});
```

### 4. Vue.js Specific Optimizations (v-memo, Suspense)

#### v-memo for Performance-Critical Lists
```vue
<template>
  <!-- ❌ Bad: Re-renders on every update -->
  <div v-for="item in expensiveList" :key="item.id">
    {{ formatExpensiveData(item) }}
  </div>
  
  <!-- ✅ Good: Memoized rendering -->
  <div 
    v-for="item in expensiveList" 
    :key="item.id"
    v-memo="[item.id, item.updatedAt, selectedItems.has(item.id)]"
  >
    {{ formatExpensiveData(item) }}
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';

const expensiveList = ref([]);
const selectedItems = ref(new Set());

// Memoize expensive computations
const formattedList = computed(() => 
  expensiveList.value.map(item => ({
    ...item,
    formatted: formatExpensiveData(item)
  }))
);
</script>
```

#### Suspense for Better UX
```vue
<!-- Parent component -->
<template>
  <Suspense>
    <!-- Async component -->
    <AsyncDataTable :endpoint="apiEndpoint" />
    
    <!-- Fallback UI -->
    <template #fallback>
      <div class="loading-skeleton">
        <div v-for="i in 10" :key="i" class="skeleton-row"></div>
      </div>
    </template>
  </Suspense>
</template>

<!-- AsyncDataTable.vue -->
<script setup>
import { ref } from 'vue';

const props = defineProps(['endpoint']);

// This async operation will trigger Suspense
const data = await fetch(props.endpoint).then(r => r.json());
const tableData = ref(data);
</script>

<template>
  <table>
    <tr v-for="row in tableData" :key="row.id">
      <td>{{ row.name }}</td>
      <td>{{ row.value }}</td>
    </tr>
  </table>
</template>
```

#### KeepAlive Optimization
```vue
<template>
  <!-- Cache expensive components -->
  <KeepAlive :max="10" :include="['ExpensiveChart', 'DataTable']">
    <component :is="currentComponent" />
  </KeepAlive>
</template>

<script setup>
import { ref, shallowRef } from 'vue';

// Use shallowRef for component references
const currentComponent = shallowRef(null);

// Dynamic component loading with caching
const componentCache = new Map();

async function loadComponent(name) {
  if (!componentCache.has(name)) {
    const component = await import(`./components/${name}.vue`);
    componentCache.set(name, component.default);
  }
  currentComponent.value = componentCache.get(name);
}
</script>
```

### 5. CSS Performance and Critical Path

#### Critical CSS Strategy
```javascript
// Critical CSS extraction during build
import { PurgeCSS } from 'purgecss';

const purgeCSSResult = await new PurgeCSS().purge({
  content: ['./src/**/*.vue', './src/**/*.js'],
  css: ['./src/styles/main.css'],
  safelist: ['active', 'focus', 'hover'], // Keep interactive states
  blocklist: ['unused-class']
});

// Inline critical CSS
const criticalCSS = `
  /* Above-the-fold styles */
  .header { display: flex; justify-content: space-between; }
  .hero { height: 50vh; background: linear-gradient(...); }
  .loading { animation: spin 1s linear infinite; }
`;
```

#### CSS Optimization Techniques
```css
/* Use CSS containment for performance */
.component {
  contain: layout style paint;
}

.list-item {
  contain: layout style;
}

/* Optimize animations with will-change */
.animated-element {
  will-change: transform;
  animation: slideIn 0.3s ease-out;
}

.animated-element.animation-done {
  will-change: auto; /* Remove after animation */
}

/* Use CSS Grid for complex layouts (faster than flexbox) */
.grid-layout {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

/* Prefer CSS transforms over layout-affecting properties */
.slide-enter-active {
  transition: transform 0.3s ease;
}
.slide-enter-from {
  transform: translateX(-100%);
}
```

### 6. Service Worker and PWA Performance

#### Advanced Service Worker
```javascript
// sw.js
const CACHE_NAME = 'app-v1.0.0';
const STATIC_CACHE = 'static-v1.0.0';
const DYNAMIC_CACHE = 'dynamic-v1.0.0';

// Cache strategies by resource type
const cacheStrategies = {
  images: 'cacheFirst',
  api: 'networkFirst',
  static: 'cacheFirst'
};

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  
  // API requests - Network First
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(request));
  }
  // Images - Cache First
  else if (request.destination === 'image') {
    event.respondWith(cacheFirst(request));
  }
  // Static assets - Stale While Revalidate
  else {
    event.respondWith(staleWhileRevalidate(request));
  }
});

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    const cache = await caches.open(DYNAMIC_CACHE);
    cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cachedResponse = await caches.match(request);
    return cachedResponse || new Response('Offline', { status: 503 });
  }
}

async function cacheFirst(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) return cachedResponse;
  
  const response = await fetch(request);
  const cache = await caches.open(STATIC_CACHE);
  cache.put(request, response.clone());
  return response;
}
```

#### Background Sync for Offline Actions
```javascript
// In your Vue component
async function submitForm(data) {
  if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
    // Queue for background sync
    await saveToIndexedDB(data);
    await navigator.serviceWorker.ready;
    return registration.sync.register('form-submission');
  } else {
    // Fallback to immediate submission
    return submitToAPI(data);
  }
}

// In service worker
self.addEventListener('sync', event => {
  if (event.tag === 'form-submission') {
    event.waitUntil(syncFormSubmissions());
  }
});

async function syncFormSubmissions() {
  const submissions = await getFromIndexedDB('pending-submissions');
  
  for (const submission of submissions) {
    try {
      await fetch('/api/submit', {
        method: 'POST',
        body: JSON.stringify(submission)
      });
      await removeFromIndexedDB('pending-submissions', submission.id);
    } catch (error) {
      console.log('Sync failed, will retry:', error);
      break; // Stop trying if network is still unavailable
    }
  }
}
```

### 7. Runtime Performance Monitoring

#### Performance API Integration
```javascript
// Performance monitoring composable
import { ref, onMounted } from 'vue';

export function usePerformanceMonitoring() {
  const metrics = ref({
    lcp: null,
    fid: null,
    cls: null,
    ttfb: null
  });
  
  onMounted(() => {
    // Monitor Core Web Vitals
    if ('PerformanceObserver' in window) {
      // Largest Contentful Paint
      new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        const lastEntry = entries[entries.length - 1];
        metrics.value.lcp = lastEntry.startTime;
      }).observe({ entryTypes: ['largest-contentful-paint'] });
      
      // First Input Delay
      new PerformanceObserver((entryList) => {
        const firstInput = entryList.getEntries()[0];
        metrics.value.fid = firstInput.processingStart - firstInput.startTime;
      }).observe({ entryTypes: ['first-input'] });
      
      // Cumulative Layout Shift
      let cumulativeLayoutShift = 0;
      new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          if (!entry.hadRecentInput) {
            cumulativeLayoutShift += entry.value;
          }
        }
        metrics.value.cls = cumulativeLayoutShift;
      }).observe({ entryTypes: ['layout-shift'] });
    }
    
    // Time to First Byte
    const navigationEntry = performance.getEntriesByType('navigation')[0];
    if (navigationEntry) {
      metrics.value.ttfb = navigationEntry.responseStart - navigationEntry.requestStart;
    }
  });
  
  return { metrics };
}
```

#### Real-time Performance Tracking
```javascript
// Performance analytics service
class PerformanceAnalytics {
  constructor(apiEndpoint) {
    this.apiEndpoint = apiEndpoint;
    this.queue = [];
    this.flushInterval = 30000; // 30 seconds
    this.startAutoFlush();
  }
  
  track(metric, value, tags = {}) {
    this.queue.push({
      metric,
      value,
      tags,
      timestamp: Date.now(),
      url: window.location.href,
      userAgent: navigator.userAgent
    });
    
    if (this.queue.length >= 10) {
      this.flush();
    }
  }
  
  async flush() {
    if (this.queue.length === 0) return;
    
    const data = [...this.queue];
    this.queue = [];
    
    try {
      await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (error) {
      // Re-queue on failure
      this.queue.unshift(...data);
    }
  }
  
  startAutoFlush() {
    setInterval(() => this.flush(), this.flushInterval);
    
    // Flush on page unload
    window.addEventListener('beforeunload', () => this.flush());
  }
}
```

---

## Database Performance (MongoDB) {#database-performance}

### 1. Query Optimization and Indexing Strategies

#### Advanced Indexing Patterns
```javascript
// Compound indexes for multi-field queries
db.users.createIndex(
  { "status": 1, "createdAt": -1, "priority": 1 },
  { 
    name: "status_created_priority_idx",
    background: true,
    partialFilterExpression: { "status": { $in: ["active", "pending"] } }
  }
);

// Text search optimization
db.posts.createIndex(
  { 
    "title": "text", 
    "content": "text", 
    "tags": "text" 
  },
  {
    weights: { "title": 10, "content": 5, "tags": 1 },
    name: "post_search_idx"
  }
);

// TTL index for auto-cleanup
db.sessions.createIndex(
  { "expiresAt": 1 },
  { expireAfterSeconds: 0 }
);

// Sparse index for optional fields
db.users.createIndex(
  { "phoneNumber": 1 },
  { sparse: true, unique: true }
);
```

#### Query Optimization Examples
```javascript
// ❌ Bad: Inefficient query patterns
const badQuery = await db.collection('orders').find({
  $where: "this.total > this.discount", // Avoid $where
  "items.name": /product/i // Unanchored regex
}).toArray();

// ✅ Good: Optimized query patterns
const goodQuery = await db.collection('orders').aggregate([
  // Use $match early to reduce dataset
  {
    $match: {
      status: "completed",
      createdAt: { 
        $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) 
      }
    }
  },
  // Use $addFields for computed fields
  {
    $addFields: {
      isHighValue: { $gt: ["$total", "$discount"] }
    }
  },
  // Index-friendly text search
  {
    $match: {
      "items.name": { $regex: /^product/, $options: "i" }
    }
  },
  // Project only needed fields
  {
    $project: {
      _id: 1,
      total: 1,
      status: 1,
      isHighValue: 1
    }
  }
]);
```

#### Index Monitoring and Optimization
```javascript
// Analyze query performance
const explainResult = await db.collection('users').find({
  status: "active",
  lastLogin: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
}).explain("executionStats");

console.log({
  executionTimeMillis: explainResult.executionStats.executionTimeMillis,
  totalDocsExamined: explainResult.executionStats.totalDocsExamined,
  totalDocsReturned: explainResult.executionStats.totalDocsReturned,
  indexUsed: explainResult.executionStats.executionStages.indexName
});

// Index usage monitoring
const indexStats = await db.collection('users').aggregate([
  { $indexStats: {} }
]).toArray();

// Remove unused indexes
const unusedIndexes = indexStats.filter(stat => 
  stat.accesses.ops === 0 && 
  stat.name !== '_id_'
);

for (const index of unusedIndexes) {
  console.log(`Consider dropping unused index: ${index.name}`);
  // await db.collection('users').dropIndex(index.name);
}
```

### 2. Aggregation Pipeline Performance

#### Optimized Aggregation Patterns
```javascript
// ❌ Bad: Inefficient aggregation
const badAggregation = await db.collection('orders').aggregate([
  // Expensive $lookup first
  {
    $lookup: {
      from: 'users',
      localField: 'userId',
      foreignField: '_id',
      as: 'user'
    }
  },
  // Late filtering
  {
    $match: {
      status: 'completed',
      createdAt: { $gte: new Date('2024-01-01') }
    }
  }
]);

// ✅ Good: Optimized aggregation
const optimizedAggregation = await db.collection('orders').aggregate([
  // Filter early to reduce dataset
  {
    $match: {
      status: 'completed',
      createdAt: { $gte: new Date('2024-01-01') }
    }
  },
  // Index-supported sort
  {
    $sort: { createdAt: -1 }
  },
  // Limit early if possible
  {
    $limit: 1000
  },
  // Efficient lookup with pipeline
  {
    $lookup: {
      from: 'users',
      let: { userId: '$userId' },
      pipeline: [
        { $match: { $expr: { $eq: ['$_id', '$$userId'] } } },
        { $project: { name: 1, email: 1 } } // Project only needed fields
      ],
      as: 'user'
    }
  },
  // Final projection
  {
    $project: {
      total: 1,
      status: 1,
      createdAt: 1,
      'user.name': 1,
      'user.email': 1
    }
  }
]);
```

#### Complex Analytics Pipeline
```javascript
// Real-time dashboard aggregation
const dashboardMetrics = await db.collection('orders').aggregate([
  {
    $match: {
      createdAt: { 
        $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) 
      }
    }
  },
  {
    $facet: {
      // Revenue by hour
      hourlyRevenue: [
        {
          $group: {
            _id: { 
              $dateToString: { 
                format: "%Y-%m-%d %H:00", 
                date: "$createdAt" 
              }
            },
            revenue: { $sum: "$total" },
            count: { $sum: 1 }
          }
        },
        { $sort: { "_id": 1 } }
      ],
      
      // Top products
      topProducts: [
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.productId",
            quantity: { $sum: "$items.quantity" },
            revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } }
          }
        },
        { $sort: { revenue: -1 } },
        { $limit: 10 }
      ],
      
      // Geographic distribution
      geoDistribution: [
        {
          $group: {
            _id: "$shippingAddress.country",
            orders: { $sum: 1 },
            revenue: { $sum: "$total" }
          }
        },
        { $sort: { revenue: -1 } }
      ]
    }
  }
], { allowDiskUse: true }); // Allow disk usage for large datasets
```

#### Pipeline Optimization Techniques
```javascript
// Use $sample for random sampling instead of loading all data
const randomProducts = await db.collection('products').aggregate([
  { $sample: { size: 10 } },
  {
    $lookup: {
      from: 'reviews',
      localField: '_id',
      foreignField: 'productId',
      as: 'reviews'
    }
  },
  {
    $addFields: {
      avgRating: { $avg: '$reviews.rating' },
      reviewCount: { $size: '$reviews' }
    }
  }
]);

// Use $bucket for efficient grouping
const priceBuckets = await db.collection('products').aggregate([
  {
    $bucket: {
      groupBy: '$price',
      boundaries: [0, 25, 50, 100, 200, 500],
      default: '500+',
      output: {
        count: { $sum: 1 },
        avgPrice: { $avg: '$price' },
        products: { $push: '$$ROOT' }
      }
    }
  }
]);
```

### 3. Connection Pooling and Replica Sets

#### Advanced Connection Pool Configuration
```javascript
import { MongoClient } from 'mongodb';

const client = new MongoClient(connectionString, {
  // Connection pool settings
  maxPoolSize: 100,           // Maximum connections
  minPoolSize: 10,            // Minimum connections maintained
  maxConnecting: 5,           // Maximum concurrent connection attempts
  maxIdleTimeMS: 30000,       // Close after 30s idle
  waitQueueTimeoutMS: 5000,   // Max wait time for connection
  
  // Server selection
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  heartbeatFrequencyMS: 10000,
  
  // Read/Write concerns
  readPreference: 'secondaryPreferred',
  readConcern: { level: 'majority' },
  writeConcern: { w: 'majority', j: true },
  
  // Replica set settings
  replicaSet: 'rs0',
  
  // Retry configuration
  retryWrites: true,
  retryReads: true,
  
  // Compression
  compressors: ['zstd', 'zlib']
});

// Connection pool monitoring
client.on('connectionPoolCreated', (event) => {
  console.log('Connection pool created:', event);
});

client.on('connectionPoolClosed', (event) => {
  console.log('Connection pool closed:', event);
});

client.on('connectionCreated', (event) => {
  console.log('Connection created:', event);
});

client.on('connectionClosed', (event) => {
  console.log('Connection closed:', event);
});
```

#### Read Preference Optimization
```javascript
// Service class with read preference strategies
class OrderService {
  constructor(db) {
    this.db = db;
  }
  
  // Real-time data - read from primary
  async createOrder(orderData) {
    return this.db.collection('orders', {
      readPreference: 'primary'
    }).insertOne(orderData);
  }
  
  // Analytics data - read from secondary
  async getOrderAnalytics(filters) {
    return this.db.collection('orders', {
      readPreference: 'secondaryPreferred',
      readConcern: { level: 'available' } // Faster for analytics
    }).aggregate([
      { $match: filters },
      // ... aggregation pipeline
    ]).toArray();
  }
  
  // User-facing data - balanced approach
  async getUserOrders(userId) {
    return this.db.collection('orders', {
      readPreference: 'nearest' // Lowest latency
    }).find({ userId }).toArray();
  }
}
```

#### Connection Management Best Practices
```javascript
// Connection factory with health checking
class DatabaseConnectionManager {
  constructor() {
    this.client = null;
    this.db = null;
    this.healthCheckInterval = null;
  }
  
  async connect() {
    try {
      this.client = new MongoClient(process.env.MONGODB_URI, {
        // ... connection options
      });
      
      await this.client.connect();
      this.db = this.client.db(process.env.DB_NAME);
      
      // Start health monitoring
      this.startHealthCheck();
      
      console.log('Database connected successfully');
      return this.db;
    } catch (error) {
      console.error('Database connection failed:', error);
      throw error;
    }
  }
  
  startHealthCheck() {
    this.healthCheckInterval = setInterval(async () => {
      try {
        await this.db.admin().ping();
        
        // Monitor connection pool
        const poolMetrics = this.client.topology.s.servers;
        console.log('Pool metrics:', {
          totalConnections: poolMetrics.size,
          availableConnections: poolMetrics.get().pool?.availableConnectionCount
        });
      } catch (error) {
        console.error('Health check failed:', error);
        // Implement reconnection logic
        await this.reconnect();
      }
    }, 30000);
  }
  
  async reconnect() {
    console.log('Attempting to reconnect...');
    await this.close();
    await this.connect();
  }
  
  async close() {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }
    
    if (this.client) {
      await this.client.close();
    }
  }
}
```

### 4. Data Modeling for Performance

#### Embedding vs. Referencing Strategy
```javascript
// ❌ Bad: Over-normalization leading to expensive joins
const orderSchema = {
  _id: ObjectId,
  userId: ObjectId,
  items: [
    { productId: ObjectId, quantity: Number }
  ]
};

// Multiple queries required
const order = await db.orders.findOne({ _id: orderId });
const user = await db.users.findOne({ _id: order.userId });
const products = await db.products.find({ 
  _id: { $in: order.items.map(item => item.productId) }
}).toArray();

// ✅ Good: Strategic embedding for read optimization
const optimizedOrderSchema = {
  _id: ObjectId,
  userId: ObjectId,
  userInfo: {
    name: String,
    email: String // Embed frequently accessed user data
  },
  items: [
    {
      productId: ObjectId,
      productName: String,    // Embed for display
      productSku: String,
      price: Number,
      quantity: Number
    }
  ],
  shippingAddress: {
    street: String,
    city: String,
    country: String
  },
  summary: {
    subtotal: Number,
    tax: Number,
    shipping: Number,
    total: Number
  }
};

// Single query retrieves all needed data
const completeOrder = await db.orders.findOne({ _id: orderId });
```

#### Polymorphic Pattern for Flexible Schemas
```javascript
// Flexible event schema using polymorphic pattern
const eventSchema = {
  _id: ObjectId,
  type: String, // 'user_action', 'system_event', 'error'
  timestamp: Date,
  userId: ObjectId,
  
  // Common fields
  source: String,
  sessionId: String,
  
  // Type-specific data
  data: {
    // For user_action
    action: String,
    page: String,
    
    // For system_event
    component: String,
    status: String,
    
    // For error
    errorCode: String,
    message: String,
    stack: String
  }
};

// Efficient querying with compound indexes
db.events.createIndex({ type: 1, timestamp: -1 });
db.events.createIndex({ userId: 1, timestamp: -1 });
db.events.createIndex({ 'data.action': 1, timestamp: -1 });

// Query patterns
const userActions = await db.events.find({
  type: 'user_action',
  userId: userId,
  timestamp: { $gte: startDate }
}).sort({ timestamp: -1 });
```

#### Bucketing Pattern for Time Series Data
```javascript
// Time series data with bucketing for performance
const metricsBucketSchema = {
  _id: ObjectId,
  metricType: String,
  bucketTime: Date, // Rounded to hour/day
  userId: ObjectId,
  
  // Bucket data points
  measurements: [
    {
      timestamp: Date,
      value: Number,
      tags: Object
    }
  ],
  
  // Pre-calculated aggregates
  summary: {
    count: Number,
    sum: Number,
    avg: Number,
    min: Number,
    max: Number,
    first: Date,
    last: Date
  }
};

// Efficient insertion with upsert
async function recordMetric(metricType, userId, value, timestamp = new Date()) {
  const bucketTime = new Date(timestamp);
  bucketTime.setMinutes(0, 0, 0); // Round to hour
  
  await db.metricsBuckets.updateOne(
    {
      metricType,
      userId,
      bucketTime,
      'measurements.100': { $exists: false } // Max 100 per bucket
    },
    {
      $push: {
        measurements: { timestamp, value }
      },
      $inc: {
        'summary.count': 1,
        'summary.sum': value
      },
      $min: { 'summary.min': value },
      $max: { 'summary.max': value },
      $setOnInsert: { 'summary.first': timestamp },
      $set: { 'summary.last': timestamp }
    },
    { upsert: true }
  );
  
  // Calculate average
  await db.metricsBuckets.updateOne(
    { metricType, userId, bucketTime },
    [
      {
        $set: {
          'summary.avg': {
            $divide: ['$summary.sum', '$summary.count']
          }
        }
      }
    ]
  );
}
```

### 5. Monitoring and Profiling Tools

#### Database Performance Monitoring
```javascript
// MongoDB profiler configuration
// Enable profiler for slow operations
db.setProfilingLevel(2, { slowms: 100 });

// Analyze slow queries
const slowQueries = db.system.profile.find().sort({ ts: -1 }).limit(10);

slowQueries.forEach(query => {
  console.log({
    duration: query.millis,
    command: query.command,
    executionStats: query.execStats,
    timestamp: query.ts
  });
});

// Real-time monitoring service
class DatabaseMonitor {
  constructor(db) {
    this.db = db;
    this.metrics = {
      queries: 0,
      slowQueries: 0,
      avgResponseTime: 0,
      connectionCount: 0
    };
  }
  
  async startMonitoring() {
    setInterval(async () => {
      await this.collectMetrics();
    }, 10000); // Every 10 seconds
  }
  
  async collectMetrics() {
    try {
      // Server status
      const serverStatus = await this.db.admin().serverStatus();
      
      // Connection metrics
      this.metrics.connectionCount = serverStatus.connections.current;
      
      // Operation counters
      const opCounters = serverStatus.opcounters;
      this.metrics.queries = opCounters.query + opCounters.getmore;
      
      // WiredTiger cache statistics
      const cacheStats = serverStatus.wiredTiger.cache;
      const cacheHitRatio = (
        cacheStats['pages read into cache'] > 0 
          ? (cacheStats['pages read into cache'] - cacheStats['pages read from disk']) / 
            cacheStats['pages read into cache']
          : 0
      ) * 100;
      
      console.log({
        connections: this.metrics.connectionCount,
        cacheHitRatio: `${cacheHitRatio.toFixed(2)}%`,
        memoryUsage: `${(serverStatus.mem.resident)} MB`,
        uptime: `${Math.floor(serverStatus.uptime / 3600)} hours`
      });
      
      // Check for slow queries
      await this.checkSlowQueries();
      
    } catch (error) {
      console.error('Monitoring error:', error);
    }
  }
  
  async checkSlowQueries() {
    const recentSlowQueries = await this.db.system.profile.find({
      ts: { $gte: new Date(Date.now() - 10000) }, // Last 10 seconds
      millis: { $gte: 100 }
    }).toArray();
    
    if (recentSlowQueries.length > 0) {
      console.warn(`Found ${recentSlowQueries.length} slow queries:`);
      recentSlowQueries.forEach(query => {
        console.warn({
          duration: `${query.millis}ms`,
          operation: query.command,
          collection: query.ns
        });
      });
    }
  }
  
  // Index analysis
  async analyzeIndexUsage() {
    const collections = await this.db.listCollections().toArray();
    
    for (const collection of collections) {
      const collName = collection.name;
      const indexStats = await this.db.collection(collName).aggregate([
        { $indexStats: {} }
      ]).toArray();
      
      console.log(`\nIndex usage for ${collName}:`);
      indexStats.forEach(stat => {
        console.log({
          index: stat.name,
          operations: stat.accesses.ops,
          since: stat.accesses.since
        });
      });
    }
  }
}
```

#### Performance Testing Framework
```javascript
// Database performance testing suite
class DatabasePerformanceTest {
  constructor(db) {
    this.db = db;
    this.testResults = [];
  }
  
  async runQueryPerformanceTest(testName, query, iterations = 100) {
    console.log(`Running test: ${testName}`);
    
    const results = [];
    
    for (let i = 0; i < iterations; i++) {
      const start = performance.now();
      await query();
      const end = performance.now();
      results.push(end - start);
    }
    
    const stats = this.calculateStats(results);
    
    this.testResults.push({
      testName,
      ...stats,
      iterations
    });
    
    console.log(`${testName} results:`, stats);
    return stats;
  }
  
  calculateStats(results) {
    const sorted = results.sort((a, b) => a - b);
    const sum = results.reduce((a, b) => a + b, 0);
    
    return {
      avg: sum / results.length,
      median: sorted[Math.floor(sorted.length / 2)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      p99: sorted[Math.floor(sorted.length * 0.99)],
      min: sorted[0],
      max: sorted[sorted.length - 1]
    };
  }
  
  async testSuite() {
    // Test 1: Simple query performance
    await this.runQueryPerformanceTest(
      'Simple Find Query',
      () => this.db.collection('users').findOne({ email: 'test@example.com' })
    );
    
    // Test 2: Aggregation performance
    await this.runQueryPerformanceTest(
      'Complex Aggregation',
      () => this.db.collection('orders').aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: '$userId', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } },
        { $limit: 10 }
      ]).toArray()
    );
    
    // Test 3: Index effectiveness
    await this.runQueryPerformanceTest(
      'Indexed vs Non-indexed',
      () => this.db.collection('products').find({ 
        category: 'electronics',
        price: { $gte: 100, $lte: 500 }
      }).toArray()
    );
    
    return this.testResults;
  }
}
```

---

## Infrastructure & Monitoring {#infrastructure-monitoring}

### 1. Performance Monitoring Tools and Metrics

#### Comprehensive APM Setup with Datadog
```javascript
// APM initialization
import tracer from 'dd-trace';

tracer.init({
  service: 'my-node-app',
  env: process.env.NODE_ENV,
  version: process.env.APP_VERSION,
  
  // Performance optimizations
  runtimeMetrics: true,
  profiling: true,
  
  // Sampling for high-traffic apps
  sampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  
  // Custom tags
  tags: {
    datacenter: process.env.DATACENTER,
    cluster: process.env.CLUSTER_NAME
  }
});

// Custom metrics collection
import { StatsD } from 'node-statsd';

class MetricsCollector {
  constructor() {
    this.statsd = new StatsD({
      host: process.env.STATSD_HOST,
      port: process.env.STATSD_PORT,
      prefix: 'myapp.'
    });
  }
  
  // Business metrics
  recordUserAction(action, duration, tags = {}) {
    this.statsd.timing('user.action.duration', duration, tags);
    this.statsd.increment('user.action.count', 1, { action, ...tags });
  }
  
  // Performance metrics
  recordDatabaseQuery(collection, operation, duration, success = true) {
    this.statsd.timing('db.query.duration', duration, {
      collection,
      operation,
      success: success.toString()
    });
  }
  
  // Error tracking
  recordError(error, context = {}) {
    this.statsd.increment('errors.count', 1, {
      type: error.constructor.name,
      code: error.code || 'unknown',
      ...context
    });
  }
  
  // Memory monitoring
  recordMemoryUsage() {
    const memUsage = process.memoryUsage();
    this.statsd.gauge('memory.heap.used', memUsage.heapUsed);
    this.statsd.gauge('memory.heap.total', memUsage.heapTotal);
    this.statsd.gauge('memory.rss', memUsage.rss);
  }
}
```

#### Custom Performance Middleware
```javascript
// Express/NestJS performance middleware
function performanceMiddleware() {
  const metrics = new MetricsCollector();
  
  return (req, res, next) => {
    const startTime = Date.now();
    const startCpuUsage = process.cpuUsage();
    
    // Track request
    req.startTime = startTime;
    req.requestId = generateRequestId();
    
    // Response time tracking
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const cpuUsage = process.cpuUsage(startCpuUsage);
      
      // Record metrics
      metrics.recordUserAction('http_request', duration, {
        method: req.method,
        route: req.route?.path || req.path,
        status: res.statusCode.toString(),
        user_agent: req.get('User-Agent')
      });
      
      // CPU usage metrics
      const cpuPercent = (cpuUsage.user + cpuUsage.system) / 1000 / duration * 100;
      metrics.statsd.gauge('cpu.usage.percent', cpuPercent);
      
      // Log slow requests
      if (duration > 1000) {
        console.warn('Slow request detected:', {
          requestId: req.requestId,
          method: req.method,
          path: req.path,
          duration,
          cpuPercent,
          memoryUsage: process.memoryUsage()
        });
      }
    });
    
    next();
  };
}
```

### 2. Application Performance Monitoring (APM)

#### Distributed Tracing Implementation
```javascript
// OpenTelemetry setup for distributed tracing
import { NodeSDK } from '@opentelemetry/auto-instrumentations-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { JaegerExporter } from '@opentelemetry/exporter-jaeger';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';

const sdk = new NodeSDK({
  resource: new Resource({
    [SemanticResourceAttributes.SERVICE_NAME]: 'my-service',
    [SemanticResourceAttributes.SERVICE_VERSION]: process.env.APP_VERSION,
  }),
  
  traceExporter: new JaegerExporter({
    endpoint: process.env.JAEGER_ENDPOINT,
  }),
  
  instrumentations: [
    getNodeAutoInstrumentations({
      // Disable fs instrumentation for better performance
      '@opentelemetry/instrumentation-fs': {
        enabled: false,
      },
      
      // Custom database instrumentation
      '@opentelemetry/instrumentation-mongodb': {
        enhancedDatabaseReporting: true,
      },
      
      // HTTP instrumentation
      '@opentelemetry/instrumentation-http': {
        ignoredIncomingRequestHooks: [
          (req) => req.url?.includes('/health') // Ignore health checks
        ]
      }
    }),
  ],
});

sdk.start();

// Custom span creation for business logic
import { trace, context } from '@opentelemetry/api';

const tracer = trace.getTracer('business-logic');

async function processOrder(orderData) {
  const span = tracer.startSpan('process-order');
  
  try {
    span.setAttributes({
      'order.id': orderData.id,
      'order.value': orderData.total,
      'user.id': orderData.userId
    });
    
    // Nested spans for detailed tracing
    const validationSpan = tracer.startSpan('validate-order', { parent: span });
    await validateOrder(orderData);
    validationSpan.end();
    
    const paymentSpan = tracer.startSpan('process-payment', { parent: span });
    const paymentResult = await processPayment(orderData);
    paymentSpan.setAttributes({
      'payment.method': paymentResult.method,
      'payment.status': paymentResult.status
    });
    paymentSpan.end();
    
    span.setStatus({ code: 1 }); // OK
    return paymentResult;
    
  } catch (error) {
    span.recordException(error);
    span.setStatus({ code: 2, message: error.message }); // ERROR
    throw error;
  } finally {
    span.end();
  }
}
```

#### Error Tracking and Alerting
```javascript
import * as Sentry from '@sentry/node';
import { ProfilingIntegration } from '@sentry/profiling-node';

// Sentry configuration for error tracking
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  release: process.env.APP_VERSION,
  
  // Performance monitoring
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  profilesSampleRate: 0.1,
  
  integrations: [
    new ProfilingIntegration(),
    new Sentry.Integrations.Mongo({
      useMongoose: true
    }),
    new Sentry.Integrations.Http({ tracing: true }),
  ],
  
  beforeSend(event) {
    // Filter out sensitive data
    if (event.request?.data) {
      delete event.request.data.password;
      delete event.request.data.token;
    }
    return event;
  }
});

// Custom error handling middleware
class ErrorHandler {
  constructor() {
    this.alertThresholds = {
      errorRate: 0.05, // 5% error rate
      responseTime: 2000, // 2 seconds
      memoryUsage: 0.8 // 80% memory usage
    };
  }
  
  handleError(error, context = {}) {
    // Log error with context
    console.error('Application error:', {
      error: error.message,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString()
    });
    
    // Send to Sentry with additional context
    Sentry.withScope((scope) => {
      scope.setTag('component', context.component || 'unknown');
      scope.setContext('additional', context);
      Sentry.captureException(error);
    });
    
    // Check for critical conditions
    this.checkAlertConditions(error, context);
  }
  
  checkAlertConditions(error, context) {
    // Check error rate
    const recentErrors = this.getRecentErrorCount();
    const recentRequests = this.getRecentRequestCount();
    const errorRate = recentErrors / recentRequests;
    
    if (errorRate > this.alertThresholds.errorRate) {
      this.sendAlert('high_error_rate', {
        errorRate: (errorRate * 100).toFixed(2) + '%',
        threshold: (this.alertThresholds.errorRate * 100) + '%'
      });
    }
    
    // Check memory usage
    const memUsage = process.memoryUsage();
    const memUsagePercent = memUsage.heapUsed / memUsage.heapTotal;
    
    if (memUsagePercent > this.alertThresholds.memoryUsage) {
      this.sendAlert('high_memory_usage', {
        usage: (memUsagePercent * 100).toFixed(2) + '%',
        heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024) + 'MB'
      });
    }
  }
  
  async sendAlert(type, data) {
    // Integration with alerting services (PagerDuty, Slack, etc.)
    const alertPayload = {
      severity: 'warning',
      service: process.env.SERVICE_NAME,
      type,
      data,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV
    };
    
    // Send to multiple channels
    await Promise.allSettled([
      this.sendToSlack(alertPayload),
      this.sendToPagerDuty(alertPayload),
      this.sendToEmail(alertPayload)
    ]);
  }
}
```

### 3. Real User Monitoring (RUM)

#### Client-Side Performance Tracking
```javascript
// RUM SDK for frontend applications
class RealUserMonitoring {
  constructor(config) {
    this.config = config;
    this.metrics = {
      navigationTiming: {},
      resourceTiming: [],
      userInteractions: [],
      errors: []
    };
    
    this.initialize();
  }
  
  initialize() {
    // Core Web Vitals tracking
    this.trackCoreWebVitals();
    
    // Navigation timing
    this.trackNavigationTiming();
    
    // Resource loading
    this.trackResourceTiming();
    
    // User interactions
    this.trackUserInteractions();
    
    // JavaScript errors
    this.trackErrors();
    
    // Send data periodically
    this.startDataTransmission();
  }
  
  trackCoreWebVitals() {
    // Largest Contentful Paint
    new PerformanceObserver((entryList) => {
      const entries = entryList.getEntries();
      const lastEntry = entries[entries.length - 1];
      
      this.metrics.lcp = {
        value: lastEntry.startTime,
        rating: this.getRating('LCP', lastEntry.startTime),
        element: lastEntry.element?.tagName
      };
      
      this.sendMetric('lcp', this.metrics.lcp);
    }).observe({ entryTypes: ['largest-contentful-paint'] });
    
    // First Input Delay
    new PerformanceObserver((entryList) => {
      const firstInput = entryList.getEntries()[0];
      
      this.metrics.fid = {
        value: firstInput.processingStart - firstInput.startTime,
        rating: this.getRating('FID', firstInput.processingStart - firstInput.startTime)
      };
      
      this.sendMetric('fid', this.metrics.fid);
    }).observe({ entryTypes: ['first-input'] });
    
    // Cumulative Layout Shift
    let cumulativeLayoutShift = 0;
    new PerformanceObserver((entryList) => {
      for (const entry of entryList.getEntries()) {
        if (!entry.hadRecentInput) {
          cumulativeLayoutShift += entry.value;
        }
      }
      
      this.metrics.cls = {
        value: cumulativeLayoutShift,
        rating: this.getRating('CLS', cumulativeLayoutShift)
      };
    }).observe({ entryTypes: ['layout-shift'] });
  }
  
  trackNavigationTiming() {
    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0];
      
      this.metrics.navigationTiming = {
        dnsLookup: navigation.domainLookupEnd - navigation.domainLookupStart,
        tcpConnect: navigation.connectEnd - navigation.connectStart,
        tlsHandshake: navigation.connectEnd - navigation.secureConnectionStart,
        serverResponse: navigation.responseEnd - navigation.requestStart,
        domParsing: navigation.domContentLoadedEventEnd - navigation.responseEnd,
        resourceLoading: navigation.loadEventStart - navigation.domContentLoadedEventEnd,
        totalPageLoad: navigation.loadEventEnd - navigation.navigationStart
      };
      
      this.sendMetric('navigation', this.metrics.navigationTiming);
    });
  }
  
  trackUserInteractions() {
    const interactionTypes = ['click', 'keydown', 'scroll'];
    
    interactionTypes.forEach(type => {
      document.addEventListener(type, (event) => {
        const interaction = {
          type,
          timestamp: performance.now(),
          target: this.getElementSelector(event.target),
          page: window.location.pathname
        };
        
        this.metrics.userInteractions.push(interaction);
      }, { passive: true });
    });
    
    // Track long tasks (blocking the main thread)
    new PerformanceObserver((entryList) => {
      for (const entry of entryList.getEntries()) {
        this.sendMetric('longTask', {
          duration: entry.duration,
          startTime: entry.startTime,
          attribution: entry.attribution
        });
      }
    }).observe({ entryTypes: ['longtask'] });
  }
  
  getRating(metric, value) {
    const thresholds = {
      LCP: { good: 2500, poor: 4000 },
      FID: { good: 100, poor: 300 },
      CLS: { good: 0.1, poor: 0.25 }
    };
    
    const threshold = thresholds[metric];
    if (value <= threshold.good) return 'good';
    if (value <= threshold.poor) return 'needs-improvement';
    return 'poor';
  }
  
  async sendMetric(type, data) {
    const payload = {
      type,
      data,
      metadata: {
        url: window.location.href,
        userAgent: navigator.userAgent,
        timestamp: Date.now(),
        sessionId: this.getSessionId(),
        userId: this.getUserId()
      }
    };
    
    // Use sendBeacon for reliability
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        this.config.endpoint,
        JSON.stringify(payload)
      );
    } else {
      // Fallback to fetch
      fetch(this.config.endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: { 'Content-Type': 'application/json' },
        keepalive: true
      }).catch(console.error);
    }
  }
}

// Usage
const rum = new RealUserMonitoring({
  endpoint: '/api/rum',
  sampleRate: 0.1 // Sample 10% of sessions
});
```

### 4. Performance Budgets and SLAs

#### Performance Budget Framework
```javascript
// Performance budget configuration
const performanceBudgets = {
  // Core Web Vitals targets
  coreWebVitals: {
    lcp: { target: 2500, warning: 2000 }, // milliseconds
    fid: { target: 100, warning: 75 },
    cls: { target: 0.1, warning: 0.05 }
  },
  
  // Bundle size budgets
  bundles: {
    main: { target: 250000, warning: 200000 }, // bytes
    vendor: { target: 500000, warning: 400000 },
    total: { target: 1000000, warning: 800000 }
  },
  
  // API response times
  api: {
    p50: { target: 200, warning: 150 }, // milliseconds
    p95: { target: 500, warning: 400 },
    p99: { target: 1000, warning: 800 }
  },
  
  // Database query performance
  database: {
    reads: { target: 50, warning: 30 },
    writes: { target: 100, warning: 75 },
    aggregations: { target: 500, warning: 300 }
  }
};

class PerformanceBudgetMonitor {
  constructor(budgets) {
    this.budgets = budgets;
    this.violations = [];
  }
  
  checkWebVitalsBudget(metrics) {
    const violations = [];
    
    Object.entries(this.budgets.coreWebVitals).forEach(([metric, budget]) => {
      const value = metrics[metric];
      
      if (value > budget.target) {
        violations.push({
          metric,
          value,
          target: budget.target,
          severity: 'error',
          overage: ((value - budget.target) / budget.target * 100).toFixed(1) + '%'
        });
      } else if (value > budget.warning) {
        violations.push({
          metric,
          value,
          target: budget.warning,
          severity: 'warning',
          message: `Approaching budget limit`
        });
      }
    });
    
    return violations;
  }
  
  checkBundleSizeBudget(bundleAnalysis) {
    const violations = [];
    
    Object.entries(bundleAnalysis.bundles).forEach(([bundle, size]) => {
      const budget = this.budgets.bundles[bundle];
      if (!budget) return;
      
      if (size > budget.target) {
        violations.push({
          type: 'bundle-size',
          bundle,
          size,
          target: budget.target,
          severity: 'error',
          overage: ((size - budget.target) / budget.target * 100).toFixed(1) + '%'
        });
      }
    });
    
    return violations;
  }
  
  async generateBudgetReport() {
    const report = {
      timestamp: new Date().toISOString(),
      violations: this.violations,
      summary: {
        totalViolations: this.violations.length,
        errorCount: this.violations.filter(v => v.severity === 'error').length,
        warningCount: this.violations.filter(v => v.severity === 'warning').length
      }
    };
    
    // Send to monitoring system
    await this.sendReport(report);
    
    return report;
  }
}
```

#### SLA Monitoring and Alerting
```javascript
// SLA monitoring service
class SLAMonitor {
  constructor() {
    this.slas = {
      availability: 99.9, // 99.9% uptime
      responseTime: {
        p50: 200,  // 50th percentile < 200ms
        p95: 500,  // 95th percentile < 500ms
        p99: 1000  // 99th percentile < 1000ms
      },
      errorRate: 0.1, // < 0.1% error rate
      throughput: 1000 // > 1000 requests/minute
    };
    
    this.measurements = {
      uptime: [],
      responseTimes: [],
      errors: [],
      requests: []
    };
    
    this.startMonitoring();
  }
  
  startMonitoring() {
    // Collect metrics every minute
    setInterval(() => {
      this.collectMetrics();
    }, 60000);
    
    // Generate SLA reports every hour
    setInterval(() => {
      this.generateSLAReport();
    }, 3600000);
  }
  
  async collectMetrics() {
    const now = Date.now();
    
    try {
      // Health check for availability
      const healthCheck = await this.performHealthCheck();
      this.measurements.uptime.push({
        timestamp: now,
        available: healthCheck.success,
        responseTime: healthCheck.responseTime
      });
      
      // Response time percentiles
      const recentRequests = await this.getRecentRequests();
      if (recentRequests.length > 0) {
        const percentiles = this.calculatePercentiles(
          recentRequests.map(r => r.responseTime)
        );
        
        this.measurements.responseTimes.push({
          timestamp: now,
          ...percentiles
        });
      }
      
      // Error rate
      const errorRate = await this.calculateErrorRate();
      this.measurements.errors.push({
        timestamp: now,
        rate: errorRate
      });
      
      // Throughput
      const throughput = await this.calculateThroughput();
      this.measurements.requests.push({
        timestamp: now,
        requestsPerMinute: throughput
      });
      
    } catch (error) {
      console.error('SLA monitoring error:', error);
    }
  }
  
  calculatePercentiles(values) {
    const sorted = values.sort((a, b) => a - b);
    
    return {
      p50: sorted[Math.floor(sorted.length * 0.5)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      p99: sorted[Math.floor(sorted.length * 0.99)]
    };
  }
  
  async generateSLAReport() {
    const endTime = Date.now();
    const startTime = endTime - (24 * 60 * 60 * 1000); // Last 24 hours
    
    // Calculate availability
    const uptimeData = this.measurements.uptime.filter(
      m => m.timestamp >= startTime
    );
    const availabilityPercent = (
      uptimeData.filter(m => m.available).length / uptimeData.length
    ) * 100;
    
    // Calculate average response times
    const responseTimeData = this.measurements.responseTimes.filter(
      m => m.timestamp >= startTime
    );
    const avgResponseTimes = responseTimeData.reduce((acc, curr) => {
      acc.p50 += curr.p50;
      acc.p95 += curr.p95;
      acc.p99 += curr.p99;
      return acc;
    }, { p50: 0, p95: 0, p99: 0 });
    
    Object.keys(avgResponseTimes).forEach(key => {
      avgResponseTimes[key] /= responseTimeData.length;
    });
    
    // Calculate average error rate
    const errorData = this.measurements.errors.filter(
      m => m.timestamp >= startTime
    );
    const avgErrorRate = errorData.reduce((sum, m) => sum + m.rate, 0) / errorData.length;
    
    // SLA compliance check
    const slaCompliance = {
      availability: {
        target: this.slas.availability,
        actual: availabilityPercent,
        compliant: availabilityPercent >= this.slas.availability
      },
      responseTime: {
        p50: {
          target: this.slas.responseTime.p50,
          actual: avgResponseTimes.p50,
          compliant: avgResponseTimes.p50 <= this.slas.responseTime.p50
        },
        p95: {
          target: this.slas.responseTime.p95,
          actual: avgResponseTimes.p95,
          compliant: avgResponseTimes.p95 <= this.slas.responseTime.p95
        },
        p99: {
          target: this.slas.responseTime.p99,
          actual: avgResponseTimes.p99,
          compliant: avgResponseTimes.p99 <= this.slas.responseTime.p99
        }
      },
      errorRate: {
        target: this.slas.errorRate,
        actual: avgErrorRate,
        compliant: avgErrorRate <= this.slas.errorRate
      }
    };
    
    const report = {
      period: { startTime, endTime },
      compliance: slaCompliance,
      summary: {
        overallCompliant: Object.values(slaCompliance).every(metric => 
          typeof metric.compliant === 'boolean' ? 
            metric.compliant : 
            Object.values(metric).every(submetric => submetric.compliant)
        )
      }
    };
    
    // Alert on SLA violations
    if (!report.summary.overallCompliant) {
      await this.sendSLAViolationAlert(report);
    }
    
    return report;
  }
}
```

### 5. CI/CD Performance Gates

#### Automated Performance Testing in CI/CD
```yaml
# .github/workflows/performance-tests.yml
name: Performance Tests

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  lighthouse-ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Use Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Build application
        run: npm run build
        
      - name: Start application
        run: npm start &
        
      - name: Wait for server
        run: npx wait-on http://localhost:3000
        
      - name: Run Lighthouse CI
        run: |
          npm install -g @lhci/cli
          lhci autorun
        env:
          LHCI_GITHUB_APP_TOKEN: ${{ secrets.LHCI_GITHUB_APP_TOKEN }}

  bundle-analysis:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Bundle Analysis
        run: |
          npm run build:analyze
          node scripts/check-bundle-size.js
          
  load-testing:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Start application
        run: |
          docker-compose up -d
          npx wait-on http://localhost:3000
          
      - name: Run load tests
        run: |
          npm install -g artillery
          artillery run tests/load/api-load-test.yml
          
      - name: Performance regression check
        run: node scripts/performance-regression-check.js
```

#### Performance Budget Enforcement
```javascript
// scripts/check-bundle-size.js
const fs = require('fs');
const path = require('path');

const BUDGET_CONFIG = {
  maxBundleSize: 250 * 1024, // 250KB
  maxVendorSize: 500 * 1024, // 500KB
  maxTotalSize: 1024 * 1024,  // 1MB
  maxChunks: 10
};

function checkBundleSize() {
  const buildDir = path.join(__dirname, '../dist');
  const files = fs.readdirSync(buildDir);
  
  let mainBundleSize = 0;
  let vendorBundleSize = 0;
  let totalSize = 0;
  let chunkCount = 0;
  
  const violations = [];
  
  files.forEach(file => {
    if (file.endsWith('.js')) {
      const filePath = path.join(buildDir, file);
      const stats = fs.statSync(filePath);
      const size = stats.size;
      
      totalSize += size;
      chunkCount++;
      
      if (file.includes('vendor')) {
        vendorBundleSize += size;
      } else if (file.includes('main') || file.includes('app')) {
        mainBundleSize += size;
      }
      
      console.log(`${file}: ${(size / 1024).toFixed(2)}KB`);
    }
  });
  
  // Check violations
  if (mainBundleSize > BUDGET_CONFIG.maxBundleSize) {
    violations.push(`Main bundle size ${(mainBundleSize / 1024).toFixed(2)}KB exceeds budget ${(BUDGET_CONFIG.maxBundleSize / 1024)}KB`);
  }
  
  if (vendorBundleSize > BUDGET_CONFIG.maxVendorSize) {
    violations.push(`Vendor bundle size ${(vendorBundleSize / 1024).toFixed(2)}KB exceeds budget ${(BUDGET_CONFIG.maxVendorSize / 1024)}KB`);
  }
  
  if (totalSize > BUDGET_CONFIG.maxTotalSize) {
    violations.push(`Total bundle size ${(totalSize / 1024).toFixed(2)}KB exceeds budget ${(BUDGET_CONFIG.maxTotalSize / 1024)}KB`);
  }
  
  if (chunkCount > BUDGET_CONFIG.maxChunks) {
    violations.push(`Chunk count ${chunkCount} exceeds budget ${BUDGET_CONFIG.maxChunks}`);
  }
  
  console.log('\n=== Bundle Analysis ===');
  console.log(`Main bundle: ${(mainBundleSize / 1024).toFixed(2)}KB`);
  console.log(`Vendor bundle: ${(vendorBundleSize / 1024).toFixed(2)}KB`);
  console.log(`Total size: ${(totalSize / 1024).toFixed(2)}KB`);
  console.log(`Chunk count: ${chunkCount}`);
  
  if (violations.length > 0) {
    console.error('\n❌ Performance budget violations:');
    violations.forEach(violation => console.error(`  - ${violation}`));
    process.exit(1);
  } else {
    console.log('\n✅ All performance budgets passed!');
  }
}

checkBundleSize();
```

#### Lighthouse CI Configuration
```javascript
// lighthouserc.js
module.exports = {
  ci: {
    collect: {
      url: [
        'http://localhost:3000/',
        'http://localhost:3000/dashboard',
        'http://localhost:3000/products'
      ],
      numberOfRuns: 3,
      settings: {
        chromeFlags: '--no-sandbox'
      }
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.8 }],
        'categories:accessibility': ['error', { minScore: 0.9 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'categories:seo': ['error', { minScore: 0.9 }],
        
        // Core Web Vitals
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
        'first-input-delay': ['error', { maxNumericValue: 100 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
        
        // Other performance metrics
        'first-contentful-paint': ['error', { maxNumericValue: 1800 }],
        'speed-index': ['error', { maxNumericValue: 3000 }],
        'total-blocking-time': ['error', { maxNumericValue: 300 }]
      }
    },
    upload: {
      target: 'temporary-public-storage'
    }
  }
};
```

## Performance Impact Summary

### Expected Performance Improvements

| Optimization Area | Improvement Range | Key Metrics |
|------------------|-------------------|-------------|
| **Event Loop Optimization** | 30-50% faster response times | Response time: 300ms → 100ms |
| **Memory Management** | 20-40% memory reduction | Heap usage: <1GB sustained |
| **Database Optimization** | 10x faster queries | Query time: 2000ms → 50ms |
| **Vue.js Bundle Splitting** | 50-70% faster initial load | Bundle size: 1MB → 300KB |
| **Redis Caching** | 90% cache hit ratio | Read latency: 300ms → 35ms |
| **MongoDB Indexing** | 1000x query speedup | Collection scan → Index scan |
| **CDN Implementation** | 60-80% faster asset delivery | Global latency: <100ms |

### Key Performance Metrics to Track

1. **Backend Metrics:**
   - Response time (p50, p95, p99)
   - Throughput (requests/second)
   - Error rate
   - Memory usage
   - CPU utilization
   - Database connection pool efficiency

2. **Frontend Metrics:**
   - Core Web Vitals (LCP, FID, CLS)
   - Bundle size and load time
   - Time to Interactive (TTI)
   - First Contentful Paint (FCP)
   - Cumulative Layout Shift (CLS)

3. **Database Metrics:**
   - Query execution time
   - Index hit ratio
   - Connection pool utilization
   - Cache hit ratio
   - Replication lag

4. **Infrastructure Metrics:**
   - Availability (99.9%+ target)
   - Mean Time to Recovery (MTTR)
   - Alert response time
   - SLA compliance

This comprehensive guide provides specific, actionable performance optimization techniques for 2025, with measurable improvements and real-world code examples. Implement these strategies progressively, measuring impact at each step to ensure optimal results for your specific use case.