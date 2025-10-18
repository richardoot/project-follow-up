# Performance Monitoring & Observability Standards

## Application Performance Monitoring (APM)

**Implement comprehensive APM with OpenTelemetry.**  
Use OpenTelemetry as the standard for distributed tracing, metrics collection, and observability across all application layers.  

*Why?* Provides vendor-neutral observability, enables end-to-end request tracking, and facilitates performance bottleneck identification.

**Example:**
```typescript
// ✅ OpenTelemetry setup for Node.js application
// tracing.ts
import { NodeSDK } from '@opentelemetry/sdk-node'
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node'
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics'
import { Resource } from '@opentelemetry/resources'
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions'

const sdk = new NodeSDK({
  resource: new Resource({
    [SemanticResourceAttributes.SERVICE_NAME]: process.env.SERVICE_NAME || 'api-service',
    [SemanticResourceAttributes.SERVICE_VERSION]: process.env.SERVICE_VERSION || '1.0.0',
    [SemanticResourceAttributes.DEPLOYMENT_ENVIRONMENT]: process.env.NODE_ENV || 'development'
  }),
  
  // Auto-instrumentation for common libraries
  instrumentations: [
    getNodeAutoInstrumentations({
      '@opentelemetry/instrumentation-http': {
        ignoreIncomingRequestHook: (req) => {
          // Ignore health checks and metrics endpoints
          return req.url?.includes('/health') || req.url?.includes('/metrics')
        },
        ignoreOutgoingRequestHook: (req) => {
          // Ignore requests to monitoring endpoints
          return req.hostname?.includes('monitoring') || req.hostname?.includes('metrics')
        }
      },
      '@opentelemetry/instrumentation-express': {
        enabled: true
      },
      '@opentelemetry/instrumentation-mongoose': {
        enabled: true
      },
      '@opentelemetry/instrumentation-redis': {
        enabled: true
      }
    })
  ],
  
  // Configure metric collection
  metricReader: new PeriodicExportingMetricReader({
    exportIntervalMillis: 30000, // Export every 30 seconds
    exportTimeoutMillis: 10000   // 10 second timeout
  })
})

// Initialize tracing
sdk.start()

// Graceful shutdown
process.on('SIGTERM', () => {
  sdk.shutdown()
    .then(() => console.log('Tracing terminated'))
    .catch((error) => console.log('Error terminating tracing', error))
    .finally(() => process.exit(0))
})

// ✅ Custom instrumentation service
import { trace, metrics, SpanStatusCode } from '@opentelemetry/api'
import { Injectable } from '@nestjs/common'

@Injectable()
export class ObservabilityService {
  private tracer = trace.getTracer('custom-operations')
  private meter = metrics.getMeter('custom-metrics')
  
  // Custom metrics
  private httpRequestCounter = this.meter.createCounter('http_requests_total', {
    description: 'Total number of HTTP requests'
  })
  
  private httpRequestDuration = this.meter.createHistogram('http_request_duration_seconds', {
    description: 'Duration of HTTP requests in seconds'
  })
  
  private businessMetricCounter = this.meter.createCounter('business_operations_total', {
    description: 'Total number of business operations'
  })
  
  // Trace business operations
  async traceOperation<T>(
    operationName: string,
    operation: () => Promise<T>,
    attributes?: Record<string, string | number>
  ): Promise<T> {
    return this.tracer.startActiveSpan(operationName, async (span) => {
      try {
        if (attributes) {
          span.setAttributes(attributes)
        }
        
        const result = await operation()
        
        span.setStatus({ code: SpanStatusCode.OK })
        span.addEvent('operation_completed')
        
        return result
      } catch (error) {
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: error.message
        })
        span.recordException(error)
        throw error
      } finally {
        span.end()
      }
    })
  }
  
  // Record HTTP metrics
  recordHttpRequest(method: string, route: string, statusCode: number, duration: number) {
    const labels = {
      method,
      route,
      status_code: statusCode.toString()
    }
    
    this.httpRequestCounter.add(1, labels)
    this.httpRequestDuration.record(duration / 1000, labels) // Convert to seconds
  }
  
  // Record business metrics
  recordBusinessOperation(operation: string, success: boolean, attributes?: Record<string, string>) {
    this.businessMetricCounter.add(1, {
      operation,
      success: success.toString(),
      ...attributes
    })
  }
  
  // Create custom spans for detailed tracing
  createSpan(name: string, attributes?: Record<string, string | number>) {
    const span = this.tracer.startSpan(name)
    if (attributes) {
      span.setAttributes(attributes)
    }
    return span
  }
}

// ✅ Performance monitoring middleware
@Injectable()
export class PerformanceMiddleware implements NestMiddleware {
  constructor(private observability: ObservabilityService) {}
  
  use(req: Request, res: Response, next: NextFunction) {
    const startTime = Date.now()
    const originalSend = res.send
    
    // Override response send to capture metrics
    res.send = function(body) {
      const duration = Date.now() - startTime
      const route = req.route?.path || req.path
      
      // Record HTTP metrics
      this.observability.recordHttpRequest(
        req.method,
        route,
        res.statusCode,
        duration
      )
      
      // Add response headers
      res.setHeader('X-Response-Time', `${duration}ms`)
      res.setHeader('X-Trace-ID', req.headers['x-trace-id'] || 'unknown')
      
      return originalSend.call(this, body)
    }.bind(this)
    
    next()
  }
}
```

## Real User Monitoring (RUM)

**Track real user performance with client-side monitoring.**  
Implement comprehensive RUM to understand actual user experience and identify performance issues in production.  

*Why?* Provides insights into real-world performance, identifies geographical and device-specific issues, and tracks performance regression impacts on users.

**Example:**
```typescript
// ✅ Client-side performance monitoring
// services/clientMonitoring.ts
export class ClientPerformanceMonitor {
  private config: MonitoringConfig
  private sessionId: string
  private userId?: string
  
  constructor(config: MonitoringConfig) {
    this.config = config
    this.sessionId = this.generateSessionId()
    this.initialize()
  }
  
  private initialize() {
    this.trackPageLoad()
    this.trackInteractions()
    this.trackErrors()
    this.trackResourceLoading()
    this.sendHeartbeat()
  }
  
  // Track Core Web Vitals
  private trackPageLoad() {
    // LCP tracking
    if ('PerformanceObserver' in window) {
      new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const lastEntry = entries[entries.length - 1]
        
        this.sendMetric('lcp', {
          value: lastEntry.startTime,
          element: (lastEntry as any).element?.tagName || 'unknown',
          url: window.location.pathname,
          timestamp: Date.now()
        })
      }).observe({ entryTypes: ['largest-contentful-paint'] })
      
      // FID tracking
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          this.sendMetric('fid', {
            value: (entry as any).processingStart - entry.startTime,
            eventType: (entry as any).name,
            timestamp: entry.startTime
          })
        }
      }).observe({ entryTypes: ['first-input'] })
      
      // CLS tracking
      let clsValue = 0
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!(entry as any).hadRecentInput) {
            clsValue += (entry as any).value
          }
        }
        
        this.sendMetric('cls', {
          value: clsValue,
          timestamp: Date.now()
        })
      }).observe({ entryTypes: ['layout-shift'] })
    }
    
    // Navigation timing
    window.addEventListener('load', () => {
      setTimeout(() => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
        
        this.sendMetric('navigation', {
          dns: navigation.domainLookupEnd - navigation.domainLookupStart,
          tcp: navigation.connectEnd - navigation.connectStart,
          request: navigation.responseStart - navigation.requestStart,
          response: navigation.responseEnd - navigation.responseStart,
          dom: navigation.domContentLoadedEventEnd - navigation.responseEnd,
          load: navigation.loadEventEnd - navigation.loadEventStart,
          total: navigation.loadEventEnd - navigation.navigationStart
        })
      }, 0)
    })
  }
  
  // Track user interactions
  private trackInteractions() {
    const trackClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      const startTime = performance.now()
      
      // Track click-to-response time
      const observer = new MutationObserver(() => {
        const responseTime = performance.now() - startTime
        
        this.sendMetric('interaction', {
          type: 'click',
          element: target.tagName,
          className: target.className,
          responseTime,
          timestamp: Date.now()
        })
        
        observer.disconnect()
      })
      
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true
      })
      
      // Stop observing after 5 seconds
      setTimeout(() => observer.disconnect(), 5000)
    }
    
    // Throttled click tracking
    let clickTimeout: number
    document.addEventListener('click', (event) => {
      clearTimeout(clickTimeout)
      clickTimeout = setTimeout(() => trackClick(event), 100)
    })
    
    // Track scroll performance
    let scrollTimeout: number
    let scrollStart = 0
    
    window.addEventListener('scroll', () => {
      if (!scrollStart) {
        scrollStart = performance.now()
      }
      
      clearTimeout(scrollTimeout)
      scrollTimeout = setTimeout(() => {
        const scrollTime = performance.now() - scrollStart
        
        this.sendMetric('scroll', {
          duration: scrollTime,
          scrollY: window.scrollY,
          timestamp: Date.now()
        })
        
        scrollStart = 0
      }, 150)
    })
  }
  
  // Track JavaScript errors
  private trackErrors() {
    window.addEventListener('error', (event) => {
      this.sendMetric('error', {
        type: 'javascript',
        message: event.message,
        filename: event.filename,
        line: event.lineno,
        column: event.colno,
        stack: event.error?.stack,
        timestamp: Date.now()
      })
    })
    
    window.addEventListener('unhandledrejection', (event) => {
      this.sendMetric('error', {
        type: 'promise',
        message: event.reason?.message || String(event.reason),
        stack: event.reason?.stack,
        timestamp: Date.now()
      })
    })
  }
  
  // Track resource loading performance
  private trackResourceLoading() {
    if ('PerformanceObserver' in window) {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const resource = entry as PerformanceResourceTiming
          
          // Only track slow resources or failures
          if (resource.duration > 1000 || resource.transferSize === 0) {
            this.sendMetric('resource', {
              name: resource.name,
              type: this.getResourceType(resource.name),
              duration: resource.duration,
              size: resource.transferSize,
              status: resource.transferSize === 0 ? 'failed' : 'success',
              timestamp: Date.now()
            })
          }
        }
      }).observe({ entryTypes: ['resource'] })
    }
  }
  
  private getResourceType(url: string): string {
    if (url.match(/\.(css)$/)) return 'css'
    if (url.match(/\.(js)$/)) return 'javascript'
    if (url.match(/\.(png|jpg|jpeg|gif|webp|svg)$/)) return 'image'
    if (url.match(/\.(woff|woff2|eot|ttf)$/)) return 'font'
    if (url.includes('/api/')) return 'api'
    return 'other'
  }
  
  // Send performance metrics
  private sendMetric(type: string, data: any) {
    const metric = {
      type,
      data,
      sessionId: this.sessionId,
      userId: this.userId,
      url: window.location.href,
      userAgent: navigator.userAgent,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight
      },
      connection: this.getConnectionInfo(),
      timestamp: Date.now()
    }
    
    // Use sendBeacon for reliability
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        this.config.endpoint,
        JSON.stringify(metric)
      )
    } else {
      // Fallback to fetch
      fetch(this.config.endpoint, {
        method: 'POST',
        body: JSON.stringify(metric),
        headers: {
          'Content-Type': 'application/json'
        },
        keepalive: true
      }).catch(console.error)
    }
  }
  
  private getConnectionInfo() {
    const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection
    
    if (connection) {
      return {
        effectiveType: connection.effectiveType,
        downlink: connection.downlink,
        rtt: connection.rtt,
        saveData: connection.saveData
      }
    }
    
    return null
  }
  
  private generateSessionId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36)
  }
  
  // Send periodic heartbeat
  private sendHeartbeat() {
    setInterval(() => {
      this.sendMetric('heartbeat', {
        memoryUsage: (performance as any).memory ? {
          used: (performance as any).memory.usedJSHeapSize,
          total: (performance as any).memory.totalJSHeapSize,
          limit: (performance as any).memory.jsHeapSizeLimit
        } : null,
        timing: {
          now: performance.now(),
          timeOrigin: performance.timeOrigin
        }
      })
    }, 60000) // Every minute
  }
  
  // Public methods for manual tracking
  public setUserId(userId: string) {
    this.userId = userId
  }
  
  public trackCustomEvent(name: string, data: any) {
    this.sendMetric('custom', {
      name,
      data,
      timestamp: Date.now()
    })
  }
  
  public trackUserAction(action: string, element?: string) {
    this.sendMetric('user_action', {
      action,
      element,
      timestamp: Date.now()
    })
  }
}

// ✅ Vue.js integration
// plugins/monitoring.client.ts
export default defineNuxtPlugin(() => {
  const monitor = new ClientPerformanceMonitor({
    endpoint: '/api/metrics',
    sampleRate: 0.1 // Sample 10% of users
  })
  
  const router = useRouter()
  
  // Track route changes
  router.afterEach((to, from) => {
    monitor.trackCustomEvent('route_change', {
      from: from.path,
      to: to.path,
      timing: performance.now()
    })
  })
  
  // Track user authentication
  const user = useUser()
  watch(user, (newUser) => {
    if (newUser?.id) {
      monitor.setUserId(newUser.id)
    }
  }, { immediate: true })
  
  return {
    provide: {
      monitor
    }
  }
})
```

## Performance Budgets & SLAs

**Define and enforce performance budgets.**  
Establish measurable performance targets and implement automated monitoring to ensure compliance.  

*Why?* Prevents performance regression, ensures consistent user experience, and provides clear targets for optimization efforts.

**Example:**
```typescript
// ✅ Performance budget configuration
// performance-budget.config.ts
export const performanceBudgets = {
  // Bundle size budgets
  bundles: {
    main: { maxSize: '250kb', warning: '200kb' },
    vendor: { maxSize: '500kb', warning: '400kb' },
    css: { maxSize: '50kb', warning: '40kb' },
    images: { maxSize: '2mb', warning: '1.5mb' }
  },
  
  // Core Web Vitals targets
  webVitals: {
    lcp: { good: 2500, needsImprovement: 4000 }, // ms
    fid: { good: 100, needsImprovement: 300 },   // ms
    cls: { good: 0.1, needsImprovement: 0.25 }   // score
  },
  
  // Custom performance metrics
  customMetrics: {
    apiResponseTime: { target: 200, maximum: 500 }, // ms
    pageLoadTime: { target: 3000, maximum: 5000 },  // ms
    resourceLoadTime: { target: 1000, maximum: 2000 }, // ms
    jsErrorRate: { target: 0.001, maximum: 0.01 },  // percentage
    availabilityUptime: { target: 99.9, minimum: 99.5 } // percentage
  },
  
  // Resource limits
  resources: {
    maxHttpRequests: 50,
    maxCssRules: 4000,
    maxDomElements: 1500,
    maxImageSize: '500kb',
    maxFontLoadTime: 3000
  }
}

// ✅ Performance monitoring service
@Injectable()
export class PerformanceBudgetService {
  private metrics: Map<string, MetricHistory> = new Map()
  private alertThresholds = performanceBudgets
  
  async checkBudgetCompliance(): Promise<BudgetComplianceReport> {
    const compliance: BudgetComplianceReport = {
      timestamp: Date.now(),
      overall: 'pass',
      violations: [],
      warnings: [],
      metrics: {}
    }
    
    // Check Core Web Vitals
    const vitalsCompliance = await this.checkWebVitalsCompliance()
    compliance.metrics.webVitals = vitalsCompliance
    
    // Check bundle sizes
    const bundleCompliance = await this.checkBundleSizeCompliance()
    compliance.metrics.bundles = bundleCompliance
    
    // Check custom metrics
    const customCompliance = await this.checkCustomMetricsCompliance()
    compliance.metrics.custom = customCompliance
    
    // Determine overall compliance
    const hasViolations = compliance.violations.length > 0
    const hasWarnings = compliance.warnings.length > 0
    
    compliance.overall = hasViolations ? 'fail' : hasWarnings ? 'warning' : 'pass'
    
    // Send alerts if needed
    if (hasViolations) {
      await this.sendComplianceAlert(compliance)
    }
    
    return compliance
  }
  
  private async checkWebVitalsCompliance(): Promise<MetricCompliance> {
    const vitals = await this.getLatestWebVitals()
    const compliance: MetricCompliance = {
      status: 'pass',
      violations: [],
      warnings: []
    }
    
    // Check LCP
    if (vitals.lcp > this.alertThresholds.webVitals.lcp.needsImprovement) {
      compliance.violations.push({
        metric: 'lcp',
        actual: vitals.lcp,
        threshold: this.alertThresholds.webVitals.lcp.needsImprovement,
        severity: 'error'
      })
    } else if (vitals.lcp > this.alertThresholds.webVitals.lcp.good) {
      compliance.warnings.push({
        metric: 'lcp',
        actual: vitals.lcp,
        threshold: this.alertThresholds.webVitals.lcp.good,
        severity: 'warning'
      })
    }
    
    // Check FID
    if (vitals.fid > this.alertThresholds.webVitals.fid.needsImprovement) {
      compliance.violations.push({
        metric: 'fid',
        actual: vitals.fid,
        threshold: this.alertThresholds.webVitals.fid.needsImprovement,
        severity: 'error'
      })
    }
    
    // Check CLS
    if (vitals.cls > this.alertThresholds.webVitals.cls.needsImprovement) {
      compliance.violations.push({
        metric: 'cls',
        actual: vitals.cls,
        threshold: this.alertThresholds.webVitals.cls.needsImprovement,
        severity: 'error'
      })
    }
    
    compliance.status = compliance.violations.length > 0 ? 'fail' : 
                      compliance.warnings.length > 0 ? 'warning' : 'pass'
    
    return compliance
  }
  
  private async checkBundleSizeCompliance(): Promise<MetricCompliance> {
    const bundleSizes = await this.getBundleSizes()
    const compliance: MetricCompliance = {
      status: 'pass',
      violations: [],
      warnings: []
    }
    
    Object.entries(bundleSizes).forEach(([bundle, size]) => {
      const budget = this.alertThresholds.bundles[bundle]
      if (!budget) return
      
      if (this.parseSize(size) > this.parseSize(budget.maxSize)) {
        compliance.violations.push({
          metric: `bundle_${bundle}`,
          actual: size,
          threshold: budget.maxSize,
          severity: 'error'
        })
      } else if (budget.warning && this.parseSize(size) > this.parseSize(budget.warning)) {
        compliance.warnings.push({
          metric: `bundle_${bundle}`,
          actual: size,
          threshold: budget.warning,
          severity: 'warning'
        })
      }
    })
    
    compliance.status = compliance.violations.length > 0 ? 'fail' : 
                      compliance.warnings.length > 0 ? 'warning' : 'pass'
    
    return compliance
  }
  
  // SLA monitoring
  async trackSLA(service: string, responseTime: number, success: boolean) {
    const slaKey = `sla_${service}`
    
    if (!this.metrics.has(slaKey)) {
      this.metrics.set(slaKey, {
        values: [],
        timestamps: [],
        successCount: 0,
        totalCount: 0
      })
    }
    
    const history = this.metrics.get(slaKey)!
    history.values.push(responseTime)
    history.timestamps.push(Date.now())
    history.totalCount++
    
    if (success) {
      history.successCount++
    }
    
    // Keep only last 1000 entries
    if (history.values.length > 1000) {
      history.values.shift()
      history.timestamps.shift()
    }
    
    // Check SLA compliance
    const availability = (history.successCount / history.totalCount) * 100
    const avgResponseTime = history.values.reduce((sum, val) => sum + val, 0) / history.values.length
    
    // Alert if SLA is breached
    if (availability < this.alertThresholds.customMetrics.availabilityUptime.minimum) {
      await this.sendSLAAlert(service, 'availability', availability)
    }
    
    if (avgResponseTime > this.alertThresholds.customMetrics.apiResponseTime.maximum) {
      await this.sendSLAAlert(service, 'response_time', avgResponseTime)
    }
  }
  
  // Generate performance report
  async generatePerformanceReport(timeRange: TimeRange): Promise<PerformanceReport> {
    const report: PerformanceReport = {
      timeRange,
      summary: {
        overallScore: 0,
        budgetCompliance: 'pass',
        trendsDescription: ''
      },
      webVitals: await this.getWebVitalsReport(timeRange),
      bundleAnalysis: await this.getBundleAnalysisReport(timeRange),
      slaCompliance: await this.getSLAComplianceReport(timeRange),
      recommendations: []
    }
    
    // Calculate overall score
    report.summary.overallScore = this.calculateOverallScore(report)
    
    // Generate recommendations
    report.recommendations = this.generateRecommendations(report)
    
    return report
  }
  
  private calculateOverallScore(report: PerformanceReport): number {
    let score = 100
    
    // Deduct points for Web Vitals issues
    if (report.webVitals.lcp.percentile95 > this.alertThresholds.webVitals.lcp.good) {
      score -= 20
    }
    if (report.webVitals.fid.percentile95 > this.alertThresholds.webVitals.fid.good) {
      score -= 15
    }
    if (report.webVitals.cls.percentile95 > this.alertThresholds.webVitals.cls.good) {
      score -= 15
    }
    
    // Deduct points for bundle size issues
    if (report.bundleAnalysis.totalSize > '1mb') {
      score -= 10
    }
    
    // Deduct points for SLA breaches
    if (report.slaCompliance.availability < 99.9) {
      score -= 25
    }
    
    return Math.max(0, score)
  }
  
  private generateRecommendations(report: PerformanceReport): string[] {
    const recommendations: string[] = []
    
    if (report.webVitals.lcp.percentile95 > 2500) {
      recommendations.push('Optimize Largest Contentful Paint by compressing images and enabling CDN caching')
    }
    
    if (report.webVitals.cls.percentile95 > 0.1) {
      recommendations.push('Reduce Cumulative Layout Shift by setting explicit dimensions for images and ads')
    }
    
    if (report.bundleAnalysis.totalSize > '800kb') {
      recommendations.push('Reduce bundle size through code splitting and tree shaking')
    }
    
    if (report.slaCompliance.averageResponseTime > 300) {
      recommendations.push('Improve API response times through caching and query optimization')
    }
    
    return recommendations
  }
  
  private parseSize(size: string): number {
    const units = { b: 1, kb: 1024, mb: 1024 * 1024, gb: 1024 * 1024 * 1024 }
    const match = size.toLowerCase().match(/^(\d+(?:\.\d+)?)(b|kb|mb|gb)$/)
    
    if (!match) return 0
    
    const value = parseFloat(match[1])
    const unit = match[2] as keyof typeof units
    
    return value * units[unit]
  }
  
  private async sendComplianceAlert(compliance: BudgetComplianceReport) {
    // Send alert to monitoring system
    console.error('Performance budget violations detected:', compliance.violations)
    
    // Could integrate with Slack, email, or incident management system
    // await this.slackService.sendAlert(`Performance budget violations: ${compliance.violations.length}`)
  }
  
  private async sendSLAAlert(service: string, metric: string, value: number) {
    console.error(`SLA breach for ${service}: ${metric} = ${value}`)
  }
}

// ✅ CI/CD Integration
// scripts/performance-check.js
const { PerformanceBudgetService } = require('./dist/services/performance-budget.service')
const { execSync } = require('child_process')

async function checkPerformanceBudget() {
  console.log('🔍 Checking performance budget compliance...')
  
  const budgetService = new PerformanceBudgetService()
  const compliance = await budgetService.checkBudgetCompliance()
  
  console.log(`📊 Overall status: ${compliance.overall}`)
  
  if (compliance.violations.length > 0) {
    console.error('❌ Performance budget violations:')
    compliance.violations.forEach(violation => {
      console.error(`  - ${violation.metric}: ${violation.actual} > ${violation.threshold}`)
    })
    process.exit(1)
  }
  
  if (compliance.warnings.length > 0) {
    console.warn('⚠️  Performance budget warnings:')
    compliance.warnings.forEach(warning => {
      console.warn(`  - ${warning.metric}: ${warning.actual} > ${warning.threshold}`)
    })
  }
  
  console.log('✅ Performance budget compliance check passed')
}

// GitHub Actions integration
if (process.env.CI) {
  checkPerformanceBudget().catch(error => {
    console.error('Performance check failed:', error)
    process.exit(1)
  })
}
```