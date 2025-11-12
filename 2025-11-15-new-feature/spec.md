# Package Upgrade Specification: ESLint 9 + Prisma 6 + Container Fixes

**Version:** 1.0  
**Date:** 2025-11-16  
**Status:** Draft  
**Priority:** High

## 1. Project Overview and Current State

### 1.1 Project Architecture

This is a monorepo with npm workspaces containing:

- **Frontend**: Vue.js application with Vite
- **Backend**: NestJS application with Fastify and PostgreSQL via Prisma
- **Shared**: Common TypeScript utilities and types
- **Root**: Configuration and tooling coordination

### 1.2 Current Package Versions

- **ESLint**: 8.57.0 (root) / 8.54.0 (backend)
- **Prisma**: 5.7.1 (@prisma/client and prisma CLI)
- **Node.js**: 24.x (specified requirement)
- **TypeScript**: 5.4.5 (root) / 5.3.2 (backend)

### 1.3 Current Infrastructure

- **Container Runtime**: Podman with docker-compose.yml
- **Database**: PostgreSQL 16 Alpine
- **Build System**: NestJS CLI + TypeScript Project References
- **CI/CD**: Husky + lint-staged pre-commit hooks

### 1.4 Current Issues

1. **Container Startup Failure**: `tsconfig.json:27:18 - error TS6053: File '/shared' not found`
   - Backend container fails to start due to missing shared workspace reference
   - Affects: `podman-compose up -d` backend service

2. **Outdated Tooling**: ESLint 8.x lacks modern flat config support
3. **Prisma Version Lag**: Missing Prisma 6.x performance and feature improvements

## 2. Upgrade Requirements and Objectives

### 2.1 Primary Objectives

1. **ESLint 9 Migration**: Implement flat configuration system
2. **Prisma 6 Upgrade**: Leverage latest ORM capabilities
3. **Container Fix**: Resolve TypeScript workspace resolution in Docker
4. **Maintain Compatibility**: Ensure all existing functionality works

### 2.2 Success Criteria

- [ ] ESLint 9 flat config working across all workspaces
- [ ] Prisma 6 running with existing schema and data
- [ ] `podman-compose up -d` successfully starts all services
- [ ] All existing tests pass
- [ ] Pre-commit hooks function correctly
- [ ] Build process completes without errors

### 2.3 Non-Goals

- Feature additions or schema changes
- Performance optimization beyond package upgrades
- Frontend tooling changes (Vue/Vite remain current)

## 3. Technical Implementation Plan

### 3.1 ESLint 9 Flat Config Migration

#### 3.1.1 Configuration Strategy

- **Migrate from**: Legacy `.eslintrc.js`/`.eslintrc.json` format
- **Migrate to**: `eslint.config.js` flat configuration
- **Scope**: Root + all workspaces (frontend, backend, shared)

#### 3.1.2 Configuration Structure

```javascript
// eslint.config.js (root)
export default [
	// Base TypeScript configuration
	{
		files: ['**/*.ts', '**/*.tsx'],
		languageOptions: {
			parser: '@typescript-eslint/parser',
			parserOptions: {
				ecmaVersion: 2022,
				sourceType: 'module',
			},
		},
		plugins: {
			'@typescript-eslint': typescriptEslint,
		},
		rules: {
			// Existing rules from configs/eslint/base.cjs
		},
	},
	// Vue-specific configuration
	{
		files: ['frontend/**/*.vue'],
		languageOptions: {
			parser: 'vue-eslint-parser',
			parserOptions: {
				parser: '@typescript-eslint/parser',
			},
		},
		plugins: {
			vue: vuePlugin,
		},
		rules: {
			// Vue-specific rules
		},
	},
	// NestJS-specific configuration
	{
		files: ['backend/src/**/*.ts'],
		rules: {
			// NestJS-specific rules
		},
	},
]
```

#### 3.1.3 Package Updates

- `eslint`: `^8.57.0` → `^9.15.0`
- `@typescript-eslint/eslint-plugin`: `^6.21.0` → `^8.13.0`
- `@typescript-eslint/parser`: `^6.21.0` → `^8.13.0`
- `@vue/eslint-config-typescript`: `^12.0.0` → `^14.1.3`
- `eslint-plugin-vue`: `^9.20.0` → `^9.30.0`

#### 3.1.4 Migration Steps

1. Install ESLint 9 and compatible plugins
2. Create `eslint.config.js` in root
3. Remove legacy `.eslintrc.*` files
4. Update workspace-specific configurations
5. Update package.json scripts
6. Test lint commands across all workspaces
7. Update pre-commit hooks

### 3.2 Prisma 6 Upgrade

#### 3.2.1 Upgrade Strategy

- **Current**: Prisma 5.7.1
- **Target**: Prisma 6.x (latest stable)
- **Approach**: In-place upgrade with schema validation

#### 3.2.2 Breaking Changes Assessment

- **Client Generation**: Enhanced type safety
- **Migration System**: Improved migration file format
- **Query Performance**: Optimized query engine
- **Driver Updates**: PostgreSQL driver improvements

#### 3.2.3 Package Updates

```json
{
	"@prisma/client": "^6.0.0",
	"prisma": "^6.0.0"
}
```

#### 3.2.4 Migration Steps

1. Update package.json dependencies
2. Run `npm install` to install new versions
3. Execute `prisma generate` to regenerate client
4. Test database connectivity
5. Verify existing queries and operations
6. Run migration verification
7. Update Docker builds to include new Prisma client

### 3.3 Container TypeScript Resolution Fix

#### 3.3.1 Root Cause Analysis

The error `File '/shared' not found` indicates:

- Backend Docker container cannot resolve workspace references
- TypeScript project references pointing to incorrect paths
- Missing shared workspace build artifacts in container

#### 3.3.2 Resolution Strategy

**Option A: Pre-build Shared Workspace**

```dockerfile
# In backend/Dockerfile
COPY ../shared ./shared
WORKDIR /app/shared
RUN npm run build
WORKDIR /app/backend
```

**Option B: Modify TypeScript References**

```json
// backend/tsconfig.json
{
	"references": [{ "path": "../shared" }]
}
```

**Option C: Container Build Context**

```yaml
# docker-compose.yml
services:
  backend:
    build:
      context: .. # Build from monorepo root
      dockerfile: backend/Dockerfile
```

#### 3.3.3 Recommended Approach

Use **Option C** (build context change) combined with Dockerfile modifications:

1. Change Docker build context to monorepo root
2. Update Dockerfile to copy entire workspace structure
3. Build shared workspace before backend
4. Ensure proper TypeScript resolution

### 3.4 Integration Testing Strategy

#### 3.4.1 Test Scenarios

1. **Linting Tests**
   - Root workspace linting
   - Individual workspace linting
   - Pre-commit hook execution
   - CI/CD pipeline linting

2. **Database Tests**
   - Prisma client generation
   - Database connection
   - Migration execution
   - Seed data operations

3. **Container Tests**
   - Backend service startup
   - Database service connectivity
   - Health check endpoints
   - Volume persistence

#### 3.4.2 Validation Commands

```bash
# ESLint validation
npm run lint
npm run lint:fix

# TypeScript compilation
npm run type-check
npm run build

# Prisma validation
cd backend && npm run db:generate
cd backend && npm run db:migrate

# Container validation
podman-compose up -d
podman-compose logs backend
curl http://localhost:3000/health
```

## 4. Risk Assessment and Mitigation

### 4.1 High-Risk Areas

#### 4.1.1 ESLint 9 Breaking Changes

**Risk**: Incompatible rules or plugin configurations  
**Probability**: Medium  
**Impact**: High  
**Mitigation**:

- Test migration in isolated branch
- Maintain rule parity with current configuration
- Document rule changes and exceptions
- Create rollback plan

#### 4.1.2 Prisma 6 Schema Compatibility

**Risk**: Generated client breaking existing code  
**Probability**: Low  
**Impact**: High  
**Mitigation**:

- Database backup before upgrade
- Comprehensive test suite execution
- Gradual rollout with feature flags
- Client code compatibility testing

#### 4.1.3 Container Build Dependencies

**Risk**: Complex workspace dependencies in Docker  
**Probability**: Medium  
**Impact**: Medium  
**Mitigation**:

- Multi-stage Dockerfile approach
- Explicit dependency copying
- Build verification scripts
- Local testing before deployment

### 4.2 Medium-Risk Areas

#### 4.2.1 Pre-commit Hook Integration

**Risk**: Hook failures blocking commits  
**Probability**: Low  
**Impact**: Medium  
**Mitigation**:

- Thorough hook testing
- Incremental rollout
- Documentation for developers

#### 4.2.2 CI/CD Pipeline Compatibility

**Risk**: Build failures in automated pipelines  
**Probability**: Low  
**Impact**: Medium  
**Mitigation**:

- Pipeline testing in feature branch
- Gradual pipeline updates
- Monitoring and alerting

### 4.3 Rollback Strategy

1. **Git-based Rollback**: Revert upgrade commits
2. **Package-specific Rollback**: Downgrade individual packages
3. **Container Rollback**: Use previous image tags
4. **Database Rollback**: Restore from backup if needed

## 5. Implementation Timeline and Dependencies

### 5.1 Phase 1: ESLint 9 Migration (Priority 1)

**Duration**: 1-2 days  
**Dependencies**: None  
**Tasks**:

- Install ESLint 9 and compatible plugins
- Create flat configuration
- Update package scripts
- Test across all workspaces
- Update documentation

### 5.2 Phase 2: Container TypeScript Fix (Priority 1)

**Duration**: 0.5-1 day  
**Dependencies**: Phase 1 completion  
**Tasks**:

- Analyze container build context
- Modify Dockerfile and docker-compose.yml
- Test container startup
- Verify application functionality

### 5.3 Phase 3: Prisma 6 Upgrade (Priority 2)

**Duration**: 0.5-1 day  
**Dependencies**: Phase 2 completion  
**Tasks**:

- Update Prisma packages
- Regenerate client
- Test database operations
- Update container builds
- Integration testing

### 5.4 Phase 4: Integration and Validation (Priority 1)

**Duration**: 0.5 day  
**Dependencies**: All previous phases  
**Tasks**:

- Full system testing
- Performance validation
- Documentation updates
- Team knowledge transfer

### 5.5 Total Timeline

**Estimated Duration**: 3-4 days  
**Critical Path**: ESLint 9 → Container Fix → Prisma 6 → Validation

## 6. Success Validation and Testing

### 6.1 Functional Validation

- [ ] All npm scripts execute successfully
- [ ] ESLint 9 flat config lints all file types
- [ ] TypeScript compilation succeeds across workspaces
- [ ] Prisma 6 client generates and connects
- [ ] Container services start and remain healthy
- [ ] Database operations function correctly

### 6.2 Performance Validation

- [ ] Build times remain comparable or improve
- [ ] Linting performance acceptable
- [ ] Database query performance maintained
- [ ] Container startup times reasonable

### 6.3 Integration Validation

- [ ] Pre-commit hooks execute successfully
- [ ] Git workflows uninterrupted
- [ ] Development workflow preserved
- [ ] Production deployment compatible

### 6.4 Regression Testing

- [ ] All existing unit tests pass
- [ ] Integration tests execute successfully
- [ ] E2E tests complete without failures
- [ ] API endpoints respond correctly
- [ ] Database seeding and migrations work

## 7. Post-Implementation Requirements

### 7.1 Documentation Updates

- Update README.md with new package versions
- Document ESLint 9 flat config structure
- Update troubleshooting guides
- Create upgrade procedure documentation

### 7.2 Team Communication

- Share upgrade summary with development team
- Document breaking changes and new features
- Provide training on new ESLint configuration
- Update development setup instructions

### 7.3 Monitoring and Maintenance

- Monitor application performance post-upgrade
- Track any upgrade-related issues
- Plan future upgrade cycles
- Maintain upgrade documentation

## 8. Appendices

### 8.1 Package Version Matrix

| Package                          | Current | Target | Notes                     |
| -------------------------------- | ------- | ------ | ------------------------- |
| eslint                           | 8.57.0  | 9.15.0 | Major version change      |
| @typescript-eslint/eslint-plugin | 6.21.0  | 8.13.0 | Breaking changes expected |
| @typescript-eslint/parser        | 6.21.0  | 8.13.0 | API changes               |
| @prisma/client                   | 5.7.1   | 6.x.x  | Performance improvements  |
| prisma                           | 5.7.1   | 6.x.x  | New migration features    |

### 8.2 Configuration Migration Reference

- ESLint legacy configs → flat config mapping
- TypeScript project reference resolution
- Docker build context modifications
- Package.json script updates

### 8.3 Emergency Contacts and Resources

- ESLint 9 migration guide
- Prisma 6 upgrade documentation
- NestJS containerization best practices
- TypeScript project references documentation

---

**Document Approval**:

- Technical Lead: _Pending_
- DevOps Engineer: _Pending_
- QA Lead: _Pending_

**Implementation Authorization**: Approved for immediate implementation upon stakeholder review.
