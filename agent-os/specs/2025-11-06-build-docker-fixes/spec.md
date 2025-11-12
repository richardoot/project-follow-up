# Build Tooling & Docker Infrastructure Fixes - Technical Specification

## Overview

This specification addresses three critical infrastructure issues in the backend application that are blocking development and deployment workflows. The focus is on fixing Husky pre-commit hooks, resolving build system problems, and implementing comprehensive Docker containerization for improved development and deployment workflows.

## Problem Analysis

### Critical Issue Analysis

#### CI-1: Husky Pre-commit Hook Failure

**Current State**: Pre-commit hook returns "sh: lint-staged: command not found"
**Root Cause Analysis**:

- PATH environment variable not properly configured in Git hook execution context
- Current hook attempts multiple fallback mechanisms but may still fail in certain shell environments
- pnpm/npx availability inconsistent across different development environments

**Impact**:

- Developers cannot commit code, completely blocking development workflow
- Code quality gates are bypassed
- CI/CD pipeline integrity compromised

#### CI-2: Build System Failure

**Current State**: `npm run build` appears to work (dist folder exists with compiled files)
**Deeper Analysis Required**:

- Investigation shows dist folder actually exists with compiled JavaScript files
- Issue may be with production build optimization or specific runtime scenarios
- Need verification of `node dist/main` execution and dependency bundling

**Impact**:

- Uncertainty about production deployment readiness
- Potential runtime failures in production environment
- Missing production optimization

#### CI-3: Missing Docker Infrastructure

**Current State**: No Dockerfile exists, docker-compose.yml has commented backend service
**Analysis**:

- PostgreSQL service properly configured and functional
- Backend service configuration exists but commented out
- Missing optimized Dockerfile for production deployment

**Impact**:

- No containerized deployment capability
- Development environment inconsistency
- Manual deployment processes

## Technical Architecture

### Solution Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Build & Docker Pipeline                 │
├─────────────────────────────────────────────────────────────┤
│  1. Git Hook Fix    │  2. Build Enhancement │  3. Docker    │
│                     │                       │  Integration  │
│  ┌─────────────┐    │  ┌─────────────────┐  │  ┌──────────┐ │
│  │   Husky     │    │  │  NestJS Build   │  │  │Multi-stage│ │
│  │ Hook Repair │────┤  │  Optimization   │──┤  │Dockerfile │ │
│  └─────────────┘    │  └─────────────────┘  │  └──────────┘ │
│                     │                       │               │
│  ┌─────────────┐    │  ┌─────────────────┐  │  ┌──────────┐ │
│  │lint-staged  │    │  │ Production Ready│  │  │ compose  │ │
│  │PATH Config  │    │  │  Bundle Output  │  │  │Integration│ │
│  └─────────────┘    │  └─────────────────┘  │  └──────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Component Design Specifications

#### Component 1: Husky Git Hook Enhancement

**Technical Requirements**:

- **TC-1.1**: Enhanced PATH resolution for multiple package manager scenarios
- **TC-1.2**: Robust fallback mechanism for different shell environments
- **TC-1.3**: Proper pnpm integration with explicit binary resolution
- **TC-1.4**: Clear error messaging and debugging information

**Implementation Strategy**:

```bash
# Enhanced pre-commit hook structure
1. Environment Setup
   - Export comprehensive PATH including all possible binary locations
   - Detect available package managers (pnpm, npm, yarn)
   - Set proper shell environment variables

2. Execution Strategy
   - Primary: pnpm exec lint-staged (native pnpm approach)
   - Secondary: npx --no-install lint-staged (cross-compatible)
   - Tertiary: Direct binary execution via node_modules/.bin
   - Fallback: Error with clear installation instructions

3. Error Handling
   - Provide detailed error messages with resolution steps
   - Log execution environment for debugging
   - Validate package.json and dependencies existence
```

#### Component 2: Build System Enhancement

**Technical Requirements**:

- **TC-2.1**: Production-ready build output validation
- **TC-2.2**: Complete dependency bundling verification
- **TC-2.3**: Prisma client generation integration
- **TC-2.4**: Runtime execution validation

**Implementation Strategy**:

```typescript
// Build process validation pipeline
1. Pre-build Validation
   - Verify all source files are accessible
   - Validate TypeScript configuration
   - Ensure Prisma client is generated

2. Build Process Enhancement
   - Add production-specific optimization flags
   - Ensure all assets are properly included
   - Validate output directory structure

3. Post-build Validation
   - Test `node dist/main` execution
   - Verify all required dependencies are available
   - Validate environment configuration loading

4. Build Script Enhancement
   - Add build verification step
   - Include dependency check
   - Production readiness validation
```

#### Component 3: Docker Infrastructure Implementation

**Technical Requirements**:

- **TC-3.1**: Multi-stage Dockerfile with optimized production image
- **TC-3.2**: Node.js 18+ runtime with security best practices
- **TC-3.3**: Integration with existing PostgreSQL docker-compose service
- **TC-3.4**: Environment-specific configuration support

**Docker Architecture**:

```dockerfile
# Multi-stage build strategy
Stage 1: Development/Build Environment
- Node.js 18-alpine base image
- Full development dependencies
- Source code compilation
- Prisma client generation

Stage 2: Production Runtime Environment
- Minimal Node.js 18-alpine runtime
- Production dependencies only
- Compiled application code
- Health checks and security configurations

Stage 3: Final Optimization
- Remove build artifacts
- Set proper user permissions
- Configure startup commands
- Implement health checks
```

## Detailed Implementation Plan

### Phase 1: Git Hook Resolution (Priority 1)

#### Task 1.1: Enhanced Husky Pre-commit Hook

**Objective**: Fix "lint-staged: command not found" error with robust PATH configuration

**Implementation Details**:

```bash
# .husky/pre-commit enhancement
#!/usr/bin/env sh

# Comprehensive PATH setup for different package managers
export PATH="$PATH:./node_modules/.bin:$(pnpm root 2>/dev/null)/node_modules/.bin:$(npm root 2>/dev/null)"

# Add common binary locations
export PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"

# Verify we're in the correct project directory
if [ ! -f "package.json" ]; then
  echo "Error: package.json not found. Are you in the project root?"
  exit 1
fi

# Enhanced lint-staged execution with comprehensive fallbacks
echo "Running lint-staged pre-commit validation..."

# Method 1: Native pnpm execution (preferred for pnpm projects)
if command -v pnpm >/dev/null 2>&1; then
  echo "Using pnpm exec lint-staged..."
  pnpm exec lint-staged
  exit_code=$?

  if [ $exit_code -eq 0 ]; then
    echo "✅ Pre-commit validation passed"
    exit 0
  else
    echo "❌ Pre-commit validation failed with pnpm exec"
  fi
fi

# Method 2: NPX fallback (cross-compatible)
if command -v npx >/dev/null 2>&1; then
  echo "Fallback: Using npx lint-staged..."
  npx --no-install lint-staged
  exit_code=$?

  if [ $exit_code -eq 0 ]; then
    echo "✅ Pre-commit validation passed"
    exit 0
  else
    echo "❌ Pre-commit validation failed with npx"
  fi
fi

# Method 3: Direct binary execution
if [ -x "./node_modules/.bin/lint-staged" ]; then
  echo "Fallback: Direct binary execution..."
  ./node_modules/.bin/lint-staged
  exit_code=$?

  if [ $exit_code -eq 0 ]; then
    echo "✅ Pre-commit validation passed"
    exit 0
  fi
fi

# Final error handling
echo "❌ Error: Unable to execute lint-staged"
echo "Debug information:"
echo "- Current directory: $(pwd)"
echo "- Available commands: $(command -v pnpm) $(command -v npx) $(command -v npm)"
echo "- PATH: $PATH"
echo "- Node modules binary exists: $(test -x ./node_modules/.bin/lint-staged && echo 'Yes' || echo 'No')"
echo ""
echo "To fix this issue:"
echo "1. Run: pnpm install"
echo "2. Verify lint-staged is installed: pnpm list lint-staged"
echo "3. Try manual execution: pnpm exec lint-staged"

exit 1
```

#### Task 1.2: Validation and Testing

**Objective**: Ensure hook works across different development environments

**Test Cases**:

1. Fresh repository clone scenario
2. Different shell environments (bash, zsh, fish)
3. Different package manager scenarios
4. macOS vs Linux compatibility
5. VSCode integrated terminal compatibility

### Phase 2: Build System Enhancement (Priority 1)

#### Task 2.1: Build Process Validation

**Objective**: Ensure production-ready build output

**Enhanced Build Scripts**:

```json
{
	"scripts": {
		"build": "pnpm run clean && pnpm run db:generate && nest build",
		"build:prod": "NODE_ENV=production pnpm run clean && pnpm run db:generate && nest build --webpack",
		"build:verify": "pnpm run build && node -e \"require('./dist/main')\" --check",
		"build:complete": "pnpm run build:prod && pnpm run build:verify",
		"clean": "rimraf dist",
		"prebuild": "pnpm run db:generate"
	}
}
```

#### Task 2.2: Production Runtime Validation

**Objective**: Verify built application can start and serve requests

**Validation Script Implementation**:

```javascript
// scripts/validate-build.js
const { spawn } = require('child_process')
const http = require('http')

async function validateBuild() {
	console.log('🔍 Validating build output...')

	// Check if main.js exists
	const fs = require('fs')
	if (!fs.existsSync('./dist/main.js')) {
		throw new Error('Build output missing: dist/main.js not found')
	}

	// Start application in test mode
	const app = spawn('node', ['dist/main'], {
		env: { ...process.env, NODE_ENV: 'test', PORT: '3001' },
	})

	// Wait for startup and test health endpoint
	await new Promise((resolve, reject) => {
		setTimeout(async () => {
			try {
				const req = http.request('http://localhost:3001/health', (res) => {
					if (res.statusCode === 200) {
						console.log('✅ Build validation successful')
						app.kill()
						resolve()
					} else {
						reject(new Error(`Health check failed: ${res.statusCode}`))
					}
				})
				req.on('error', reject)
				req.end()
			} catch (error) {
				reject(error)
			}
		}, 5000)
	})
}

validateBuild().catch(console.error)
```

### Phase 3: Docker Infrastructure Implementation (Priority 2)

#### Task 3.1: Multi-Stage Dockerfile Creation

**Objective**: Create optimized production Docker image

**Dockerfile Implementation**:

```dockerfile
# Build stage
FROM node:18-alpine AS builder

# Install pnpm globally
RUN npm install -g pnpm@10.19.0

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Generate Prisma client
RUN pnpm exec prisma generate

# Build application
RUN pnpm run build

# Production stage
FROM node:18-alpine AS production

# Install pnpm for production
RUN npm install -g pnpm@10.19.0

# Create app directory and user
WORKDIR /app
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install production dependencies only
RUN pnpm install --prod --frozen-lockfile && \
    pnpm store prune && \
    npm cache clean --force

# Copy built application
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules/.prisma ./node_modules/.prisma

# Copy prisma schema for migrations (if needed)
COPY --chown=nestjs:nodejs prisma ./prisma

# Set proper ownership
RUN chown -R nestjs:nodejs /app

# Switch to non-root user
USER nestjs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })" || exit 1

# Start application
CMD ["node", "dist/main"]
```

#### Task 3.2: Docker Compose Integration

**Objective**: Enable full-stack containerized development

**Enhanced docker-compose.yml**:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: followup-postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: FollowUp
      POSTGRES_USER: followup_user
      POSTGRES_PASSWORD: followup_password
    ports:
      - '5432:5432'
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U followup_user -d FollowUp']
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - followup-network

  backend:
    build:
      context: .
      dockerfile: Dockerfile
      target: production
    container_name: followup-backend
    restart: unless-stopped
    ports:
      - '3000:3000'
    environment:
      DATABASE_URL: postgresql://followup_user:followup_password@postgres:5432/FollowUp
      NODE_ENV: production
      PORT: 3000
    depends_on:
      postgres:
        condition: service_healthy
    networks:
      - followup-network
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

  # Development variant
  backend-dev:
    build:
      context: .
      dockerfile: Dockerfile
      target: builder
    container_name: followup-backend-dev
    restart: unless-stopped
    ports:
      - '3001:3000'
    environment:
      DATABASE_URL: postgresql://followup_user:followup_password@postgres:5432/FollowUp
      NODE_ENV: development
      PORT: 3000
    depends_on:
      postgres:
        condition: service_healthy
    volumes:
      - .:/app
      - /app/node_modules
    command: pnpm start:dev
    networks:
      - followup-network
    profiles:
      - dev

volumes:
  postgres_data:

networks:
  followup-network:
    driver: bridge
```

#### Task 3.3: Docker Optimization

**Objective**: Minimize image size and improve performance

**Optimization Strategies**:

1. **Multi-stage builds**: Separate build and runtime stages
2. **Layer optimization**: Order layers by change frequency
3. **Dependency pruning**: Remove build dependencies from production image
4. **Image scanning**: Implement security vulnerability scanning
5. **Cache optimization**: Leverage Docker layer caching

**.dockerignore Implementation**:

```dockerignore
# Development files
node_modules
npm-debug.log*
pnpm-debug.log*
.pnpm-store

# Git
.git
.gitignore

# IDE
.vscode
.idea
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
logs
*.log

# Coverage and test outputs
coverage
.nyc_output
test-results

# Environment files (will be provided at runtime)
.env
.env.local
.env.*.local

# Build artifacts (will be built in container)
dist

# Documentation
README.md
docs/
*.md

# CI/CD
.github
.gitlab-ci.yml
.travis.yml

# Docker
docker-compose.yml
docker-compose.*.yml
Dockerfile*
```

## Testing & Verification Strategy

### Verification Framework

#### Phase 1 Verification: Git Hook Functionality

**Test Suite**: Pre-commit Hook Validation

```bash
#!/bin/bash
# test-hooks.sh

echo "🧪 Testing Git Hook Functionality"

# Test 1: Clean repository commit
echo "Test 1: Clean code commit"
git add -A
git commit -m "test: clean code commit" --dry-run

# Test 2: Linting errors
echo "Test 2: Introduce linting errors"
echo "const unused = 'variable';" >> src/test.ts
git add src/test.ts
git commit -m "test: linting error" --dry-run && echo "❌ Should have failed" || echo "✅ Correctly blocked"

# Test 3: Formatting issues
echo "Test 3: Formatting issues"
echo "const formatted='badly';" >> src/test2.ts
git add src/test2.ts
git commit -m "test: formatting error" --dry-run && echo "❌ Should have failed" || echo "✅ Correctly blocked"

# Cleanup
rm -f src/test.ts src/test2.ts
```

#### Phase 2 Verification: Build System

**Test Suite**: Build Process Validation

```bash
#!/bin/bash
# test-build.sh

echo "🏗️ Testing Build System"

# Test 1: Clean build
echo "Test 1: Clean build process"
pnpm run clean
pnpm run build
[ -f "dist/main.js" ] && echo "✅ Build output created" || echo "❌ Build failed"

# Test 2: Production build
echo "Test 2: Production build"
pnpm run build:prod
[ -f "dist/main.js" ] && echo "✅ Production build created" || echo "❌ Production build failed"

# Test 3: Runtime verification
echo "Test 3: Runtime verification"
timeout 10s node dist/main && echo "✅ Application starts" || echo "❌ Runtime error"

# Test 4: Health endpoint
echo "Test 4: Health endpoint test"
node dist/main &
APP_PID=$!
sleep 5
curl -f http://localhost:3000/health && echo "✅ Health check passed" || echo "❌ Health check failed"
kill $APP_PID
```

#### Phase 3 Verification: Docker Infrastructure

**Test Suite**: Docker Functionality

```bash
#!/bin/bash
# test-docker.sh

echo "🐳 Testing Docker Infrastructure"

# Test 1: Image build
echo "Test 1: Docker image build"
docker build -t followup-backend:test . && echo "✅ Image built" || echo "❌ Build failed"

# Test 2: Container startup
echo "Test 2: Container startup"
docker run -d --name test-backend -p 3002:3000 followup-backend:test
sleep 10
curl -f http://localhost:3002/health && echo "✅ Container healthy" || echo "❌ Container unhealthy"

# Test 3: docker-compose integration
echo "Test 3: docker-compose stack"
docker-compose up -d
sleep 15
curl -f http://localhost:3000/health && echo "✅ Stack healthy" || echo "❌ Stack unhealthy"

# Cleanup
docker stop test-backend || true
docker rm test-backend || true
docker-compose down
```

## Performance & Optimization Specifications

### Performance Requirements

#### Build Performance Targets

- **Build Time**: < 2 minutes for complete build process
- **Docker Build Time**: < 5 minutes for multi-stage build
- **Container Startup**: < 30 seconds from docker run to healthy

#### Resource Optimization Targets

- **Docker Image Size**: < 200MB for production image
- **Memory Usage**: < 512MB runtime memory consumption
- **CPU Usage**: < 50% during normal operation

### Optimization Strategies

#### Build Optimization

```javascript
// webpack.config.js enhancement
const webpack = require('webpack')

module.exports = (options, webpack) => {
	return {
		...options,
		optimization: {
			minimize: true,
			sideEffects: false,
		},
		plugins: [
			...options.plugins,
			new webpack.DefinePlugin({
				'process.env.NODE_ENV': JSON.stringify(
					process.env.NODE_ENV || 'production'
				),
			}),
		],
	}
}
```

#### Docker Layer Optimization

```dockerfile
# Optimized layer structure for caching
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile

# Separate layer for application code (changes more frequently)
COPY --from=builder /app/dist ./dist
```

## Security Considerations

### Security Requirements

#### Container Security

- **User Privileges**: Run as non-root user (nestjs:nodejs)
- **Port Exposure**: Minimal port exposure (only 3000)
- **Secrets Management**: Environment variables for sensitive data
- **Image Scanning**: Regular vulnerability scanning

#### Build Security

- **Dependency Scanning**: Automated dependency vulnerability checks
- **Code Analysis**: Static analysis integration with git hooks
- **Supply Chain**: Verify package integrity during installation

### Security Implementation

```dockerfile
# Security best practices
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

# Remove package managers from production
RUN npm uninstall -g pnpm npm && \
    rm -rf /usr/local/lib/node_modules

USER nestjs
```

## Monitoring & Observability

### Health Check Implementation

```typescript
// health/health.controller.ts enhancement
import { Controller, Get } from '@nestjs/common'
import {
	HealthCheck,
	HealthCheckService,
	PrismaHealthIndicator,
} from '@nestjs/terminus'

@Controller('health')
export class HealthController {
	constructor(
		private health: HealthCheckService,
		private db: PrismaHealthIndicator
	) {}

	@Get()
	@HealthCheck()
	check() {
		return this.health.check([
			() => this.db.pingCheck('database'),
			() =>
				Promise.resolve({
					app: 'ok',
					timestamp: new Date().toISOString(),
					version: process.env.npm_package_version,
				}),
		])
	}

	@Get('ready')
	ready() {
		return {
			status: 'ready',
			timestamp: new Date().toISOString(),
		}
	}

	@Get('live')
	live() {
		return {
			status: 'alive',
			uptime: process.uptime(),
			timestamp: new Date().toISOString(),
		}
	}
}
```

## Risk Analysis & Mitigation

### Identified Risks

#### High Risk: Build Process Failure

- **Risk**: Build process may fail in production environment
- **Mitigation**: Comprehensive testing suite + staging environment validation
- **Contingency**: Rollback mechanism + manual build verification

#### Medium Risk: Docker Performance

- **Risk**: Docker containers may consume excessive resources
- **Mitigation**: Resource limits + monitoring + optimization
- **Contingency**: Horizontal scaling + resource tuning

#### Low Risk: Git Hook Compatibility

- **Risk**: Pre-commit hooks may fail in some development environments
- **Mitigation**: Comprehensive fallback mechanisms + documentation
- **Contingency**: Manual validation process + hook bypass for emergencies

## Implementation Timeline

### Phase 1: Critical Fixes (Days 1-2)

- **Day 1**: Fix Husky pre-commit hook with enhanced PATH resolution
- **Day 2**: Validate and test build system reliability

### Phase 2: Docker Infrastructure (Days 3-4)

- **Day 3**: Implement multi-stage Dockerfile and basic container functionality
- **Day 4**: Enhance docker-compose integration and optimization

### Phase 3: Testing & Validation (Day 5)

- **Day 5**: Comprehensive testing suite execution and documentation

## Success Metrics & Acceptance Criteria

### Critical Success Factors

1. **Zero pre-commit hook failures** in development workflow
2. **Reliable build output generation** with runtime verification
3. **Functional Docker containerization** with health monitoring
4. **Performance targets met** for build and runtime operations
5. **Zero regression** in existing functionality

### Key Performance Indicators

- **Developer Experience**: Commit success rate > 95%
- **Build Reliability**: Build success rate > 99%
- **Container Performance**: Startup time < 30s, Image size < 200MB
- **System Stability**: Zero critical failures during validation period

### Final Acceptance Criteria

- [ ] All git commits execute successfully with pre-commit validation
- [ ] `pnpm run build` produces functional dist directory
- [ ] `node dist/main` starts application and serves traffic
- [ ] Docker image builds and runs successfully
- [ ] docker-compose orchestrates full stack correctly
- [ ] All health checks pass consistently
- [ ] Performance benchmarks meet specified targets
- [ ] Security requirements implemented and verified

---

## Appendix

### Environment Variables Reference

```env
# Production Environment
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://user:password@host:port/database

# Development Environment
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://followup_user:followup_password@localhost:5432/FollowUp
```

### Troubleshooting Guide

```markdown
## Common Issues

### Issue: "lint-staged: command not found"

**Solution**: Verify pnpm installation and run `pnpm install`

### Issue: Build output missing

**Solution**: Check TypeScript configuration and run `pnpm run clean && pnpm run build`

### Issue: Docker build fails

**Solution**: Verify Node.js version and Docker daemon status
```

This specification provides a comprehensive technical foundation for resolving the critical build tooling and Docker infrastructure issues while ensuring robust, scalable, and maintainable solutions.
