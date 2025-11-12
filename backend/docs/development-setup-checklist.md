# Development Setup Checklist

This comprehensive checklist ensures proper setup of the development environment and validates that all systems are working correctly.

## Prerequisites

Before starting, ensure you have these tools installed:

- [ ] **Node.js 18+**: `node --version`
- [ ] **pnpm 8+**: `pnpm --version`
- [ ] **Docker**: `docker --version`
- [ ] **Git**: `git --version`

## Initial Setup

### 1. Project Clone and Dependencies

- [ ] Clone repository: `git clone <repository-url>`
- [ ] Navigate to backend: `cd backend/`
- [ ] Install dependencies: `pnpm install`
- [ ] Verify installation: `ls node_modules/.bin/nest`

### 2. Environment Configuration

- [ ] Copy environment template: `cp .env.example .env` (if exists)
- [ ] Configure database URL in `.env`
- [ ] Set up any required API keys
- [ ] Verify environment loading: `echo $DATABASE_URL`

### 3. Database Setup

- [ ] Start PostgreSQL container: `pnpm run dev:docker:up`
- [ ] Verify container running: `docker ps | grep postgres`
- [ ] Run database migrations: `pnpm run db:migrate`
- [ ] Seed initial data: `pnpm run db:seed`
- [ ] Test database connection: `pnpm run db:studio` (optional)

### 4. Git Hooks Setup

- [ ] Initialize Husky: `npx husky install`
- [ ] Verify pre-commit hook: `ls .husky/pre-commit`
- [ ] Test hook functionality: Make a test commit
- [ ] Confirm lint-staged works: Check commit passes/fails appropriately

## Build Verification

### 1. TypeScript Configuration

- [ ] Check TypeScript config: `cat tsconfig.json`
- [ ] Verify compilation: `npx tsc --noEmit`
- [ ] Check for TypeScript errors: Should show "Found 0 errors"

### 2. NestJS Configuration

- [ ] Verify NestJS CLI config: `cat nest-cli.json`
- [ ] Check NestJS CLI works: `npx nest --version`

### 3. Build Process

- [ ] Clean previous builds: `pnpm run clean`
- [ ] Run full build: `pnpm run build`
- [ ] Verify build output: `ls dist/main.js`
- [ ] Check TypeScript declarations: `find dist -name "*.d.ts" | head -5`
- [ ] Verify asset copying: `find dist -name "*.json" | head -5`

## Application Testing

### 1. Application Startup

- [ ] Start in development mode: `pnpm run start:dev`
- [ ] Application starts without errors
- [ ] All modules load successfully
- [ ] Database connection established
- [ ] Application listens on correct port (default: 3000)

### 2. Health Check Validation

- [ ] Health endpoint responds: `curl http://localhost:3000/health`
- [ ] Response format correct: JSON with status and timestamp
- [ ] Response time acceptable: < 1000ms

### 3. API Endpoint Testing

- [ ] Users endpoint accessible: `curl http://localhost:3000/users`
- [ ] POST requests work: Create test user
- [ ] GET by ID works: Retrieve specific user
- [ ] PATCH requests work: Update user data
- [ ] DELETE requests work: Remove user
- [ ] Error handling works: Test 404, 400 responses

### 4. Documentation Access

- [ ] Swagger UI accessible: `http://localhost:3000/api`
- [ ] OpenAPI JSON available: `http://localhost:3000/api-json`
- [ ] All endpoints documented correctly

## Testing Suite Validation

### 1. Unit Tests

- [ ] Run unit tests: `pnpm test`
- [ ] All tests pass
- [ ] Coverage report generated: `pnpm run test:cov`
- [ ] Coverage meets requirements (>80% recommended)

### 2. End-to-End Tests

- [ ] Run E2E tests: `pnpm run test:e2e`
- [ ] All E2E tests pass
- [ ] API endpoints tested
- [ ] Database interactions tested

### 3. Linting and Formatting

- [ ] ESLint check passes: `pnpm run lint:check`
- [ ] Prettier check passes: `pnpm run format:check`
- [ ] Fix any linting issues: `pnpm run lint`
- [ ] Fix any formatting issues: `pnpm run format`

## Code Quality Verification

### 1. Pre-commit Hook Testing

- [ ] Make a code change with linting errors
- [ ] Attempt to commit: Should be blocked
- [ ] Fix linting errors
- [ ] Commit should succeed
- [ ] Verify formatting applied automatically

### 2. Build Pipeline Testing

- [ ] Make a TypeScript change
- [ ] Build succeeds: `pnpm run build`
- [ ] Application starts with changes
- [ ] Tests pass with changes

## Development Workflow Testing

### 1. Complete Workflow

- [ ] Make code change in `src/health/health.controller.ts`
- [ ] Save file and verify formatting applied
- [ ] Run tests: `pnpm test`
- [ ] Commit changes (pre-commit hook should run)
- [ ] Build application: `pnpm run build`
- [ ] Start application: `pnpm run start:dev`
- [ ] Test endpoint: `curl http://localhost:3000/health`

### 2. Hot Reload Testing

- [ ] Start in watch mode: `pnpm run start:dev`
- [ ] Make code change
- [ ] Application auto-reloads
- [ ] Changes reflected immediately
- [ ] No manual restart required

## API Testing Tools Integration

### 1. cURL Testing

- [ ] Run cURL test suite: `./test/api-testing/curl-tests.sh`
- [ ] All endpoints respond correctly
- [ ] HTTP methods work as expected
- [ ] Error cases handled properly

### 2. Postman Integration

- [ ] Import collection: `test/api-testing/postman-collection.json`
- [ ] Import environment: `test/api-testing/postman-environment.json`
- [ ] Run collection tests
- [ ] All tests pass

### 3. Automated Testing

- [ ] Newman CLI tests: `newman run test/api-testing/postman-collection.json`
- [ ] Artillery load tests (if configured)
- [ ] CI/CD pipeline tests (if configured)

## Performance Verification

### 1. Build Performance

- [ ] Full build time: < 2 minutes
- [ ] Incremental build time: < 30 seconds
- [ ] Start time: < 10 seconds
- [ ] Memory usage reasonable: < 512MB for dev

### 2. Runtime Performance

- [ ] Health endpoint: < 100ms response
- [ ] Users list endpoint: < 500ms response
- [ ] Database queries: < 100ms average
- [ ] No memory leaks detected

## Security Checklist

### 1. Environment Security

- [ ] No secrets in git history
- [ ] Environment variables used for sensitive data
- [ ] .env files in .gitignore
- [ ] No hardcoded credentials

### 2. API Security

- [ ] Input validation working
- [ ] SQL injection protection (Prisma ORM)
- [ ] XSS prevention measures
- [ ] CORS configured appropriately

## Documentation Verification

### 1. API Documentation

- [ ] Swagger documentation complete
- [ ] All endpoints documented
- [ ] Request/response schemas accurate
- [ ] Examples provided

### 2. Development Documentation

- [ ] README.md up to date
- [ ] Setup instructions accurate
- [ ] Troubleshooting guide available
- [ ] Contributing guidelines present

## Troubleshooting Common Issues

If any step fails, consult the troubleshooting section:

### Dependencies Issues

```bash
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Database Connection Issues

```bash
pnpm run dev:docker:down
pnpm run dev:docker:up
pnpm run db:migrate
```

### Build Issues

```bash
pnpm run clean
rm -rf dist/
pnpm run build
```

### Git Hook Issues

```bash
npx husky install
chmod +x .husky/pre-commit
```

## Final Validation

### Complete System Test

- [ ] Stop all processes
- [ ] Clean all artifacts: `pnpm run clean`
- [ ] Full setup from scratch
- [ ] All steps complete successfully
- [ ] Application runs end-to-end

### Team Readiness

- [ ] All team members can complete checklist
- [ ] Common issues documented
- [ ] Rollback procedures tested
- [ ] Support channels established

## Checklist Completion

Date: **\*\***\_\_\_**\*\***

Completed by: **\*\***\_\_\_**\*\***

Issues encountered: **\*\***\_\_\_**\*\***

Resolution notes: **\*\***\_\_\_**\*\***

Environment details:

- OS: **\*\***\_\_\_**\*\***
- Node.js version: **\*\***\_\_\_**\*\***
- pnpm version: **\*\***\_\_\_**\*\***
- Docker version: **\*\***\_\_\_**\*\***

## Next Steps

After completing this checklist:

1. **Development Ready**: Begin feature development
2. **Team Onboarding**: Share checklist with team members
3. **Maintenance**: Keep checklist updated with project changes
4. **Monitoring**: Set up ongoing health checks

## Automated Checklist Script

For automated validation, run:

```bash
./scripts/validate-setup.sh
```

This script performs most checklist items automatically and reports any failures.

---

Keep this checklist updated as the project evolves. Each new team member should complete this checklist during onboarding to ensure consistent development environments.
