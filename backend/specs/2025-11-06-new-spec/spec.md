# Specification Document - Build Tooling & Docker Infrastructure Fixes

## Overview

This specification addresses critical build tooling failures and implements Docker containerization for the NestJS backend application. The project resolves three primary issues: Husky pre-commit hook failures, broken build system, and missing Docker infrastructure.

## Technical Problem Analysis

### Current State Assessment

**Environment**: NestJS backend with existing infrastructure

- Package Manager: pnpm 10.19.0
- Node.js: 24.10.0
- Git Hooks: Husky 9.1.7 + lint-staged 16.2.6
- Build Tool: @nestjs/cli 10.2.1
- Database: PostgreSQL (dockerized)

**Identified Issues**:

1. Pre-commit hooks fail with "sh: lint-staged: command not found"
2. `pnpm run build` doesn't generate dist folder
3. No Docker infrastructure for backend application

### Root Cause Analysis

**Issue 1: Husky Hook Failure**

- Root Cause: PATH resolution in Git hook environment
- Current Hook: Complex fallback logic but still failing
- Analysis: Git hooks run in restricted environment with limited PATH

**Issue 2: Build System Failure**

- Root Cause: NestJS CLI configuration or dependency resolution
- Current Config: Standard NestJS build script exists
- Analysis: May be missing dependencies or configuration mismatch

**Issue 3: Docker Infrastructure Gap**

- Root Cause: No Dockerfile exists for backend service
- Current State: Only PostgreSQL service in docker-compose
- Analysis: Need multi-stage Docker build for production optimization

## Solution Architecture

### Component Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Development Workflow                     │
├─────────────────────────────────────────────────────────────┤
│  Git Commit → Husky → lint-staged → ESLint/Prettier        │
│                          ↓                                 │
│  Build Process → NestJS CLI → TypeScript → dist/           │
│                          ↓                                 │
│  Docker Build → Multi-stage → Optimized Image              │
│                          ↓                                 │
│  Deploy → docker-compose → Backend + PostgreSQL            │
└─────────────────────────────────────────────────────────────┘
```

### Solution Components

**1. Git Hook Fix**

- Simplified PATH resolution
- Direct pnpm exec usage
- Fallback strategy for different environments

**2. Build System Repair**

- Verify NestJS CLI configuration
- Ensure proper TypeScript compilation
- Include Prisma client generation

**3. Docker Infrastructure**

- Multi-stage Dockerfile (build + runtime)
- Integration with existing docker-compose
- Environment variable configuration
- Health checks and startup optimization

## Implementation Plan

### Phase 1: Critical Fixes (Priority 1)

**Duration**: 1-2 hours
**Objective**: Restore development workflow

1. **Fix Husky Pre-commit Hook**
   - Diagnose current PATH issues
   - Simplify hook script for pnpm
   - Test hook execution
   - Verify lint-staged functionality

2. **Fix Build System**
   - Investigate build failure root cause
   - Verify NestJS CLI configuration
   - Test build output generation
   - Validate application startup

### Phase 2: Docker Infrastructure (Priority 2)

**Duration**: 2-3 hours
**Objective**: Enable containerized deployment

3. **Create Dockerfile**
   - Multi-stage build configuration
   - Dependency optimization
   - Production runtime setup
   - Security best practices

4. **Update docker-compose**
   - Add backend service definition
   - Configure environment variables
   - Set up service dependencies
   - Add health checks

### Phase 3: Testing and Validation

**Duration**: 1 hour
**Objective**: Verify all fixes work correctly

5. **End-to-End Testing**
   - Test Git commit workflow
   - Verify build process
   - Test Docker container deployment
   - Validate API functionality

## Technical Specifications

### Git Hook Configuration

```bash
#!/usr/bin/env sh
# Simplified Husky pre-commit hook
export PATH="$PATH:./node_modules/.bin"
pnpm exec lint-staged
```

### Build System Requirements

- **Input**: TypeScript source files in src/
- **Output**: Compiled JavaScript in dist/
- **Dependencies**: All production dependencies bundled
- **Prisma**: Client generation included
- **Configuration**: nest-cli.json validation

### Docker Specifications

**Dockerfile Structure**:

```dockerfile
# Stage 1: Build
FROM node:18-alpine AS builder
# Dependencies and build process

# Stage 2: Runtime
FROM node:18-alpine AS runtime
# Production setup
```

**docker-compose Backend Service**:

```yaml
backend:
  build: .
  ports:
    - '3000:3000'
  environment:
    - DATABASE_URL=postgresql://user:pass@postgres:5432/db
  depends_on:
    - postgres
```

### Environment Variables

- `DATABASE_URL`: PostgreSQL connection string
- `NODE_ENV`: production/development
- `PORT`: Application port (default: 3000)
- `LOG_LEVEL`: Logging configuration

## Testing and Verification

### Test Strategy

**1. Git Hook Testing**

```bash
# Test pre-commit hook
echo "test change" > test.txt
git add test.txt
git commit -m "test commit"
# Should run lint-staged successfully
```

**2. Build System Testing**

```bash
# Clean and build
rm -rf dist/
pnpm run build
# Verify dist/ folder exists
ls -la dist/
# Test application startup
node dist/main
```

**3. Docker Testing**

```bash
# Build Docker image
docker build -t backend-app .
# Test container startup
docker run -p 3000:3000 backend-app
# Test with docker-compose
docker-compose up
```

### Validation Checklist

- [ ] Git commits work without errors
- [ ] lint-staged executes successfully
- [ ] Build generates complete dist/ folder
- [ ] Application starts with `node dist/main`
- [ ] Docker image builds successfully
- [ ] Container serves API endpoints
- [ ] docker-compose orchestrates all services
- [ ] Health checks pass

## Risk Assessment and Mitigation

### Risk Analysis

**Risk 1: Build Dependencies**

- **Risk**: Missing or incompatible dependencies
- **Impact**: Build continues to fail
- **Mitigation**: Verify all dependencies, check version compatibility
- **Contingency**: Rebuild node_modules if necessary

**Risk 2: Environment Differences**

- **Risk**: Solutions work locally but fail in CI/CD
- **Impact**: Deployment pipeline breaks
- **Mitigation**: Test in clean environment, document requirements
- **Contingency**: Environment-specific configuration

**Risk 3: Docker Resource Usage**

- **Risk**: Large image size or slow startup
- **Impact**: Poor deployment performance
- **Mitigation**: Multi-stage builds, .dockerignore optimization
- **Contingency**: Further image optimization

**Risk 4: Database Connectivity**

- **Risk**: Container networking issues
- **Impact**: Application can't connect to database
- **Mitigation**: Proper service configuration, health checks
- **Contingency**: Network troubleshooting and configuration adjustment

## Success Metrics

### Immediate Success Criteria

1. **Git Hook Success**: 100% success rate for pre-commit hooks
2. **Build Success**: dist/ folder generated with all required files
3. **Docker Success**: Container starts and serves API within 30 seconds

### Quality Metrics

- **Build Time**: Under 2 minutes for complete build
- **Image Size**: Under 200MB for production Docker image
- **Startup Time**: Under 30 seconds for container readiness
- **Reliability**: Zero regression in existing functionality

### Performance Benchmarks

- Pre-commit hook execution: < 10 seconds
- Build process completion: < 120 seconds
- Docker image build: < 5 minutes
- Container startup: < 30 seconds
- API response time: Maintained at current levels

## Dependencies and Constraints

### Technical Dependencies

- **Node.js**: 18+ for Docker runtime
- **pnpm**: 10.19.0 for package management
- **Docker**: Latest stable for containerization
- **docker-compose**: For service orchestration

### External Dependencies

- **NestJS CLI**: Current version compatibility
- **TypeScript**: Compilation requirements
- **Prisma**: Client generation integration
- **PostgreSQL**: Database connectivity

### Constraints

- **No breaking changes** to existing application code
- **Maintain pnpm** as package manager (no npm/yarn)
- **Preserve existing** database schema and migrations
- **macOS compatibility** for development environment
- **Minimal changes** to package.json scripts

## Conclusion

### Summary

This specification provides a comprehensive solution for fixing critical build tooling issues and implementing Docker infrastructure. The approach prioritizes immediate fixes for blocking issues (Git hooks and build system) followed by infrastructure enhancements (Docker containerization).

### Key Benefits

1. **Restored Development Workflow**: Developers can commit code without hook failures
2. **Working Build System**: Application can be compiled and deployed
3. **Containerized Deployment**: Consistent environment across development and production
4. **Improved DevOps**: Docker integration enables better deployment automation

### Next Steps

1. Execute Phase 1: Fix critical Git hooks and build system
2. Validate fixes with thorough testing
3. Implement Phase 2: Docker infrastructure
4. Document deployment procedures
5. Update team on new Docker workflow

### Long-term Impact

These fixes establish a solid foundation for:

- Reliable development workflows
- Consistent build processes
- Scalable deployment infrastructure
- Enhanced team productivity
