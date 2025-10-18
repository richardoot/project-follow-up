# Turborepo Monorepo Standards

## Configuration & Setup

**Use turbo.json with proper task dependencies.**  
Define clear task pipelines with appropriate dependency chains and caching strategies.  

*Why?* Ensures tasks run in the correct order and enables efficient caching across the monorepo.

**Example:**
```json
{
  "$schema": "https://turbo.build/schema.json",
  "ui": "tui",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**", "!.next/cache/**"],
      "env": ["NODE_ENV", "NEXT_PUBLIC_*"],
      "cache": true
    },
    "dev": {
      "cache": false,
      "persistent": true,
      "interruptible": true
    },
    "test": {
      "outputs": ["coverage/**"],
      "dependsOn": ["build"],
      "cache": true,
      "interruptible": true
    }
  },
  "globalEnv": ["CI", "NODE_ENV"],
  "globalDependencies": ["package.json", "turbo.json"]
}
```

**Configure environment variables with strict filtering.**  
Define `globalEnv` and task-specific `env` arrays to control which environment variables affect caching.  

*Why?* Prevents cache invalidation from irrelevant environment changes while ensuring security.

**Example:**
```json
{
  "globalEnv": ["CI", "NODE_ENV"],
  "tasks": {
    "build": {
      "env": ["NEXT_PUBLIC_API_URL", "NEXT_PUBLIC_APP_NAME"]
    },
    "deploy": {
      "env": ["DEPLOYMENT_TARGET", "AWS_REGION"]
    }
  }
}
```

## Workspace Organization

**Organize packages by type with clear naming conventions.**  
Structure workspaces logically with consistent naming patterns.  

*Why?* Improves discoverability and makes dependency relationships clearer.

**Example:**
```json
{
  "workspaces": [
    "packages/*",
    "apps/*",
    "tools/*"
  ]
}
```

**Use scoped package naming.**  
Implement organization-scoped package names for better namespace management.  

*Why?* Prevents naming conflicts and makes package ownership clear.

**Example:**
```json
{
  "name": "@company/ui-components",
  "version": "1.0.0",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts"
}
```

## Caching Strategies

**Enable remote caching for team collaboration.**  
Configure Vercel remote cache or self-hosted solutions for shared cache benefits.  

*Why?* Dramatically reduces build times by sharing cache artifacts across team members and CI/CD.

**Example:**
```bash
# Setup Vercel remote caching
npx turbo login
npx turbo link

# Enable cache signatures for security
turbo run build --remote-cache --signature
```

**Configure selective cache restoration.**  
Use appropriate output patterns to cache only necessary artifacts.  

*Why?* Reduces I/O overhead and prevents caching of unnecessary files.

**Example:**
```json
{
  "tasks": {
    "build": {
      "outputs": [
        "dist/**",
        ".next/**",
        "!.next/cache/**",
        "!**/*.map"
      ]
    }
  }
}
```

## Pipeline Orchestration

**Use watch mode for development workflows.**  
Leverage Turborepo v2's watch mode for dependency-aware file watching.  

*Why?* Automatically re-runs tasks when dependencies change, improving development experience.

**Example:**
```bash
# Watch mode with caching
turbo watch dev lint --experimental-write-cache

# Watch specific packages
turbo watch dev --filter=@company/api
```

**Implement proper task concurrency.**  
Configure concurrency limits to optimize resource usage.  

*Why?* Prevents system overload while maximizing parallel execution benefits.

**Example:**
```json
{
  "tasks": {
    "test": {
      "concurrency": "50%"
    },
    "build": {
      "concurrency": 4
    }
  }
}
```

## CI/CD Integration

**Use turbo prune for Docker optimization.**  
Generate minimal workspace subsets for container builds.  

*Why?* Reduces Docker image size and build context, improving deployment speed.

**Example:**
```dockerfile
# Multi-stage build with turbo prune
FROM node:18-alpine AS pruner
RUN npm install -g turbo
COPY . .
RUN turbo prune web --docker

FROM node:18-alpine AS installer
COPY --from=pruner /app/out/json/ .
COPY --from=pruner /app/out/package-lock.json ./package-lock.json
RUN npm ci --only=production

FROM node:18-alpine AS builder
COPY --from=installer /app/ .
COPY --from=pruner /app/out/full/ .
RUN turbo run build --filter=web...
```

**Configure GitHub Actions with proper caching.**  
Implement efficient CI pipelines with Turborepo cache integration.  

*Why?* Reduces CI build times and computational costs through intelligent caching.

**Example:**
```yaml
name: CI
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - run: npm ci
      - run: npx turbo run build test lint --cache-dir=.turbo
        env:
          TURBO_TOKEN: ${{ secrets.TURBO_TOKEN }}
          TURBO_TEAM: ${{ secrets.TURBO_TEAM }}
```

## Performance Optimization

**Use affected command for change-based execution.**  
Run tasks only on packages affected by changes to optimize CI performance.  

*Why?* Significantly reduces CI time by avoiding unnecessary work on unchanged packages.

**Example:**
```bash
# Only test affected packages
turbo run test --filter="...[HEAD^]"

# Build affected packages and their dependencies
turbo run build --filter="...[origin/main]"
```

**Monitor and analyze cache effectiveness.**  
Regularly audit cache hit rates and task execution times.  

*Why?* Identifies optimization opportunities and ensures caching strategy effectiveness.

**Example:**
```bash
# Analyze cache performance
turbo run build --summarize

# Generate execution summary
turbo run build --dry-run=json
```

## Migration & Scaling

**Consider Nx for complex monorepos.**  
Evaluate migration to Nx for repos with 50+ packages or complex build requirements.  

*Why?* Nx provides superior performance and tooling for large-scale monorepos.

**Migration criteria:**
- **Stick with Turborepo**: Small to medium repos (< 50 packages)
- **Consider Nx**: Large repos, complex tooling needs, or performance requirements
- **Use Lerna + Nx**: Existing Lerna repos needing performance boost

**Implement incremental migration strategies.**  
Migrate gradually rather than all-at-once for large existing codebases.  

*Why?* Reduces risk and allows teams to adapt to new workflows progressively.

**Example migration steps:**
1. Add turbo.json to existing workspace
2. Configure basic build/test/lint tasks
3. Enable remote caching
4. Optimize task dependencies
5. Implement Docker optimization
6. Add advanced features (watch mode, affected runs)

## Code Generation & Scaffolding

**Use turbo generate for consistent package creation.**  
Leverage built-in scaffolding for new packages and applications.  

*Why?* Ensures consistency across packages and reduces setup time.

**Example:**
```bash
# Generate new package
turbo generate package

# Generate with custom templates
turbo generate --template=react-component MyComponent
```

**Implement custom generators for team-specific patterns.**  
Create organization-specific templates for common package types.  

*Why?* Standardizes architecture patterns and reduces boilerplate across teams.

## Security & Best Practices

**Enable cache signatures in production.**  
Use signed caches to prevent cache poisoning in production environments.  

*Why?* Protects against malicious cache manipulation and ensures build integrity.

**Example:**
```json
{
  "remoteCache": {
    "signature": true
  }
}
```

**Implement proper secret management.**  
Never commit remote cache tokens or sensitive configuration to version control.  

*Why?* Prevents unauthorized access to cache infrastructure and sensitive data.

**Example:**
```bash
# Use environment variables
export TURBO_TOKEN="your-token"
export TURBO_TEAM="your-team"

# Or use .env files (gitignored)
echo "TURBO_TOKEN=your-token" >> .env.local
```