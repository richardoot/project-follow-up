# Comprehensive Troubleshooting Guide

## Overview

This guide provides step-by-step solutions for common issues encountered with the Task Management Foundation API, including git hooks, build system, Docker infrastructure, and deployment problems.

## Table of Contents

1. [Quick Diagnostics](#quick-diagnostics)
2. [Git Hooks Issues](#git-hooks-issues)
3. [Build System Problems](#build-system-problems)
4. [Docker Infrastructure Issues](#docker-infrastructure-issues)
5. [Database Connection Problems](#database-connection-problems)
6. [Performance Issues](#performance-issues)
7. [Security & Permissions](#security--permissions)
8. [Development Environment Setup](#development-environment-setup)
9. [Emergency Recovery Procedures](#emergency-recovery-procedures)
10. [Getting Additional Help](#getting-additional-help)

---

## Quick Diagnostics

### Health Check Commands

Run these commands to quickly assess system status:

```bash
# Overall system health
./scripts/phase3-validation.sh

# Individual component tests
./scripts/test-hooks.sh    # Git hooks
./scripts/test-build.sh    # Build system
./scripts/test-docker.sh   # Docker infrastructure

# Quick health checks
curl http://localhost:3000/health     # API health
docker-compose ps                     # Service status
git status                           # Repository status
```

### Environment Verification

```bash
# Check required tools
node --version        # Should be 18+
pnpm --version        # Should be 10.19.0+
docker --version      # Should be recent
docker-compose --version

# Check project structure
ls -la Dockerfile docker-compose.yml package.json
ls -la .husky/pre-commit scripts/
```

---

## Git Hooks Issues

### Problem: "lint-staged: command not found"

**Symptoms:**

- Git commits fail with "sh: lint-staged: command not found"
- Pre-commit hook exits with error code 127
- Hook execution stops unexpectedly

**Solutions:**

1. **Install dependencies:**

   ```bash
   pnpm install
   pnpm exec lint-staged --help  # Verify installation
   ```

2. **Check PATH resolution:**

   ```bash
   echo $PATH
   which pnpm
   which npx
   ls -la node_modules/.bin/lint-staged
   ```

3. **Test hook manually:**

   ```bash
   ./.husky/pre-commit
   ```

4. **Force hook regeneration:**
   ```bash
   rm -rf .husky
   pnpm husky install
   pnpm husky add .husky/pre-commit "pnpm exec lint-staged"
   chmod +x .husky/pre-commit
   ```

### Problem: Hook execution fails in specific environments

**Symptoms:**

- Works in terminal but fails in IDE
- Different behavior between shell environments
- Inconsistent PATH resolution

**Solutions:**

1. **Test in different shells:**

   ```bash
   # Test in bash
   bash -c './.husky/pre-commit'

   # Test in zsh
   zsh -c './.husky/pre-commit'
   ```

2. **Check IDE terminal settings:**
   - Ensure IDE uses correct shell
   - Verify PATH includes node_modules/.bin
   - Restart IDE after environment changes

3. **Manual PATH export:**
   ```bash
   export PATH="$PATH:./node_modules/.bin"
   ./.husky/pre-commit
   ```

### Problem: Linting errors not detected

**Symptoms:**

- Bad code passes through pre-commit hook
- No linting output shown
- Hook completes too quickly

**Solutions:**

1. **Verify lint-staged configuration:**

   ```bash
   cat package.json | grep -A 10 "lint-staged"
   ```

2. **Test linting manually:**

   ```bash
   pnpm run lint
   pnpm run format:check
   ```

3. **Check file staging:**
   ```bash
   git add .
   git status
   pnpm exec lint-staged --debug
   ```

---

## Build System Problems

### Problem: Build fails with TypeScript errors

**Symptoms:**

- `pnpm run build` exits with error code 1
- TypeScript compilation errors
- Missing type definitions

**Solutions:**

1. **Clean and rebuild:**

   ```bash
   pnpm run clean
   rm -rf node_modules/.prisma
   pnpm install
   pnpm run db:generate
   pnpm run build
   ```

2. **Check TypeScript configuration:**

   ```bash
   npx tsc --noEmit --skipLibCheck
   cat tsconfig.json
   ```

3. **Verify all dependencies:**
   ```bash
   pnpm list --depth=0
   pnpm outdated
   ```

### Problem: Prisma client generation fails

**Symptoms:**

- "Cannot find module '@prisma/client'"
- Build fails at Prisma generation step
- Database schema changes not reflected

**Solutions:**

1. **Regenerate Prisma client:**

   ```bash
   pnpm run db:generate
   ls -la node_modules/.prisma/client/
   ```

2. **Check schema syntax:**

   ```bash
   npx prisma validate
   cat prisma/schema.prisma
   ```

3. **Database connection test:**
   ```bash
   npx prisma db push --preview-feature
   npx prisma studio
   ```

### Problem: Build output missing or corrupted

**Symptoms:**

- dist/main.js doesn't exist
- Build completes but output is empty
- Runtime errors with built application

**Solutions:**

1. **Verify build process:**

   ```bash
   pnpm run clean
   pnpm run build --verbose
   ls -la dist/
   ```

2. **Test build output:**

   ```bash
   node dist/main --help
   timeout 10s node dist/main
   ```

3. **Check build configuration:**
   ```bash
   cat nest-cli.json
   cat webpack.config.js  # if exists
   ```

---

## Docker Infrastructure Issues

### Problem: Docker daemon not running

**Symptoms:**

- "Cannot connect to Docker daemon"
- Docker commands hang or fail
- docker-compose commands fail

**Solutions:**

1. **Start Docker daemon:**

   ```bash
   # macOS
   open -a Docker

   # Linux
   sudo systemctl start docker
   sudo systemctl enable docker
   ```

2. **Check Docker status:**

   ```bash
   docker info
   docker version
   ps aux | grep docker
   ```

3. **Reset Docker if needed:**
   ```bash
   docker system prune -f
   docker-compose down
   docker system df
   ```

### Problem: Container build fails

**Symptoms:**

- "docker build" command fails
- Build context too large
- Dockerfile syntax errors

**Solutions:**

1. **Check Dockerfile syntax:**

   ```bash
   docker build --no-cache -t test-build .
   cat Dockerfile
   ```

2. **Verify build context:**

   ```bash
   ls -la .dockerignore
   du -sh .  # Check directory size
   ```

3. **Debug build step by step:**

   ```bash
   docker build --target builder -t debug-build .
   docker run -it debug-build /bin/sh
   ```

4. **Clear Docker cache:**
   ```bash
   docker builder prune
   docker system prune -a
   ```

### Problem: Container startup failures

**Symptoms:**

- Container exits immediately after start
- Health checks never pass
- Service unavailable errors

**Solutions:**

1. **Check container logs:**

   ```bash
   docker-compose logs backend
   docker logs followup-backend
   ```

2. **Test container manually:**

   ```bash
   docker run -it followup-backend /bin/sh
   docker run --rm followup-backend node --version
   ```

3. **Debug health checks:**

   ```bash
   docker exec backend curl http://localhost:3000/health
   docker inspect backend | grep Health -A 10
   ```

4. **Check environment variables:**
   ```bash
   docker exec backend env
   docker-compose config
   ```

### Problem: Service communication issues

**Symptoms:**

- Backend can't connect to PostgreSQL
- Network timeout errors
- Service discovery fails

**Solutions:**

1. **Check network configuration:**

   ```bash
   docker network ls
   docker network inspect followup_followup-network
   ```

2. **Test service connectivity:**

   ```bash
   docker exec backend ping postgres
   docker exec backend nc -zv postgres 5432
   ```

3. **Verify service dependencies:**

   ```bash
   docker-compose ps
   docker-compose config --services
   ```

4. **Reset networking:**
   ```bash
   docker-compose down
   docker network prune
   docker-compose up -d
   ```

---

## Database Connection Problems

### Problem: PostgreSQL connection refused

**Symptoms:**

- "Connection refused" errors
- Database timeout during startup
- Authentication failures

**Solutions:**

1. **Check PostgreSQL status:**

   ```bash
   docker-compose ps postgres
   docker-compose logs postgres
   ```

2. **Verify connection string:**

   ```bash
   echo $DATABASE_URL
   cat docker-compose.yml | grep DATABASE_URL
   ```

3. **Test database connectivity:**

   ```bash
   docker exec postgres pg_isready -U followup_user -d FollowUp
   docker exec postgres psql -U followup_user -d FollowUp -c "SELECT 1;"
   ```

4. **Reset database:**
   ```bash
   docker-compose down -v
   docker-compose up -d postgres
   # Wait for startup, then:
   docker-compose up -d backend
   ```

### Problem: Migration failures

**Symptoms:**

- Migration commands fail
- Schema out of sync
- Prisma client errors

**Solutions:**

1. **Check migration status:**

   ```bash
   npx prisma migrate status
   npx prisma db push
   ```

2. **Reset migrations:**

   ```bash
   npx prisma migrate reset
   npx prisma db push
   npx prisma generate
   ```

3. **Manual database reset:**
   ```bash
   docker-compose down -v
   docker-compose up -d postgres
   sleep 10
   pnpm run db:setup
   ```

---

## Performance Issues

### Problem: Slow build times

**Symptoms:**

- Build takes > 2 minutes
- Docker build times > 5 minutes
- Resource exhaustion during build

**Solutions:**

1. **Monitor resource usage:**

   ```bash
   time pnpm run build
   docker stats
   ```

2. **Clear caches:**

   ```bash
   pnpm store prune
   npm cache clean --force
   docker builder prune
   ```

3. **Optimize build process:**

   ```bash
   # Use build cache
   docker build --cache-from followup-backend .

   # Parallel builds
   docker build --build-arg BUILDKIT_INLINE_CACHE=1 .
   ```

### Problem: High memory usage

**Symptoms:**

- Container uses > 512MB RAM
- Out of memory errors
- System becomes unresponsive

**Solutions:**

1. **Monitor memory usage:**

   ```bash
   docker stats --format "table {{.Container}}\t{{.MemUsage}}\t{{.MemPerc}}"
   ```

2. **Set resource limits:**

   ```bash
   # In docker-compose.yml
   deploy:
     resources:
       limits:
         memory: 512M
   ```

3. **Profile application:**
   ```bash
   docker exec backend node --inspect=0.0.0.0:9229 dist/main
   ```

### Problem: Slow container startup

**Symptoms:**

- Container takes > 30 seconds to start
- Health checks timeout
- Service unavailable for extended periods

**Solutions:**

1. **Optimize startup:**

   ```bash
   # Check startup time
   time docker run --rm followup-backend echo "ready"
   ```

2. **Debug startup process:**

   ```bash
   docker run -it followup-backend node dist/main --dry-run
   ```

3. **Optimize health checks:**
   ```bash
   # Reduce health check interval
   healthcheck:
     interval: 10s
     timeout: 3s
     retries: 3
   ```

---

## Security & Permissions

### Problem: Permission denied errors

**Symptoms:**

- File permission errors in container
- Cannot write to mounted volumes
- Database access denied

**Solutions:**

1. **Check file permissions:**

   ```bash
   ls -la Dockerfile docker-compose.yml
   ls -la scripts/
   ls -la .husky/
   ```

2. **Fix script permissions:**

   ```bash
   chmod +x scripts/*.sh
   chmod +x .husky/pre-commit
   ```

3. **Check container user:**

   ```bash
   docker run --rm followup-backend id
   docker run --rm followup-backend whoami
   ```

4. **Fix ownership issues:**
   ```bash
   # In Dockerfile, ensure proper ownership
   COPY --chown=nestjs:nodejs . .
   USER nestjs
   ```

### Problem: Security scan failures

**Symptoms:**

- Vulnerability scanner reports issues
- Outdated dependencies
- Insecure container configuration

**Solutions:**

1. **Update dependencies:**

   ```bash
   pnpm update
   pnpm audit
   pnpm audit fix
   ```

2. **Scan Docker image:**

   ```bash
   docker scout quickview followup-backend
   ```

3. **Verify security configuration:**
   ```bash
   grep -r "USER " Dockerfile
   docker run --rm followup-backend id
   ```

---

## Development Environment Setup

### Problem: Fresh installation issues

**Symptoms:**

- Setup scripts fail
- Missing dependencies
- Configuration errors

**Solutions:**

1. **Complete fresh setup:**

   ```bash
   git clean -fdx
   pnpm install
   pnpm run dev:setup:full
   ```

2. **Verify prerequisites:**

   ```bash
   node --version  # Should be 18+
   pnpm --version  # Should be 10+
   docker --version
   git --version
   ```

3. **Step-by-step setup:**

   ```bash
   # Install dependencies
   pnpm install

   # Start database
   docker-compose up -d postgres

   # Setup database
   pnpm run db:setup

   # Build application
   pnpm run build

   # Start application
   pnpm run start:dev
   ```

### Problem: IDE integration issues

**Symptoms:**

- TypeScript errors in IDE
- Linting not working
- Debugging problems

**Solutions:**

1. **Configure IDE TypeScript:**

   ```bash
   # Ensure TypeScript workspace version
   npm list typescript
   ```

2. **Setup IDE extensions:**
   - ESLint extension
   - Prettier extension
   - Docker extension
   - Prisma extension

3. **Configure debugging:**
   ```json
   // .vscode/launch.json
   {
     "type": "node",
     "request": "launch",
     "name": "Debug Backend",
     "program": "${workspaceFolder}/dist/main",
     "preLaunchTask": "npm: build"
   }
   ```

---

## Emergency Recovery Procedures

### Complete System Reset

If all else fails, use these nuclear options:

1. **Reset Git repository:**

   ```bash
   git stash
   git clean -fdx
   git reset --hard HEAD
   ```

2. **Reset Docker completely:**

   ```bash
   docker-compose down -v
   docker system prune -a
   docker volume prune
   docker network prune
   ```

3. **Reset Node.js environment:**

   ```bash
   rm -rf node_modules package-lock.json yarn.lock
   pnpm store prune
   pnpm install
   ```

4. **Nuclear reset (use with caution):**

   ```bash
   # Backup important files first!
   cp .env .env.backup
   cp -r prisma/migrations migrations.backup

   # Complete reset
   git clean -fdx
   rm -rf node_modules
   docker system prune -a

   # Restore and rebuild
   git checkout .
   mv .env.backup .env
   mv migrations.backup prisma/migrations
   pnpm install
   docker-compose up -d
   ```

### Rollback Procedures

1. **Git rollback:**

   ```bash
   git log --oneline -10
   git reset --hard <commit-hash>
   ```

2. **Database rollback:**

   ```bash
   npx prisma migrate reset
   # Restore from backup if available
   ```

3. **Container rollback:**
   ```bash
   docker-compose down
   docker rmi followup-backend
   git checkout <previous-commit>
   docker-compose up --build -d
   ```

---

## Getting Additional Help

### Diagnostic Information to Collect

When reporting issues, include:

```bash
# System information
uname -a
node --version
pnpm --version
docker --version
docker-compose --version

# Project status
git status
git log --oneline -5

# Service status
docker-compose ps
curl -v http://localhost:3000/health

# Logs
docker-compose logs backend > backend.log
cat phase3-validation.log > validation.log
```

### Running Comprehensive Diagnostics

```bash
# Run full validation suite
./scripts/phase3-validation.sh > full-diagnostic.log 2>&1

# Run individual tests
./scripts/test-hooks.sh > hooks.log 2>&1
./scripts/test-build.sh > build.log 2>&1
./scripts/test-docker.sh > docker.log 2>&1
```

### Resources

- **API Documentation**: http://localhost:3000/api/docs
- **Health Endpoint**: http://localhost:3000/health
- **Prisma Studio**: `pnpm run db:studio`
- **Project Documentation**: `docs/` directory
- **Test Scripts**: `scripts/` directory

### Contact Points

1. Check existing documentation in `docs/`
2. Review troubleshooting sections in README.md
3. Run diagnostic scripts and collect logs
4. Consult team knowledge base
5. Create support ticket with diagnostic information

---

## Appendix: Common Error Codes

| Error Code   | Description         | Common Cause                      |
| ------------ | ------------------- | --------------------------------- |
| 127          | Command not found   | PATH issues, missing dependencies |
| 1            | General error       | Build failures, test failures     |
| 130          | Process interrupted | Manual termination (Ctrl+C)       |
| 137          | Process killed      | Out of memory                     |
| 139          | Segmentation fault  | Memory corruption                 |
| ECONNREFUSED | Connection refused  | Service not running               |
| EADDRINUSE   | Port in use         | Multiple instances running        |
| EACCES       | Permission denied   | File/directory permissions        |
| ENOENT       | File not found      | Missing files or directories      |

Remember: Most issues can be resolved by following the diagnostic steps systematically. Start with the simplest solutions before attempting complex recovery procedures.
