# Troubleshooting Guide

## Common Issues and Solutions

This guide covers the most frequent issues developers encounter when working with the monorepo configuration and their solutions.

## Installation and Setup Issues

### Issue: `npm install` fails with permission errors

**Symptoms**:

```
Error: EACCES: permission denied, mkdir '/usr/local/lib/node_modules'
```

**Solution**:

```bash
# Option 1: Use a Node version manager (recommended)
# Install nvm and use it to manage Node.js
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18

# Option 2: Fix npm permissions (if you must use global install)
npm config set prefix '~/.npm-global'
export PATH=~/.npm-global/bin:$PATH
```

**Prevention**: Always use a Node version manager (nvm, fnm, or volta) instead of system Node.js.

### Issue: Workspace dependencies not resolving

**Symptoms**:

```
Cannot resolve dependency '@shared/types' from 'frontend/src/components'
```

**Solution**:

```bash
# 1. Ensure shared workspace is built
cd shared
npm run build

# 2. Clear node_modules and reinstall
cd ../
rm -rf node_modules package-lock.json
rm -rf frontend/node_modules backend/node_modules shared/node_modules
npm install

# 3. Rebuild TypeScript references
npm run type-check
```

**Prevention**: Always build the shared workspace before working on frontend/backend.

### Issue: Husky hooks not installing

**Symptoms**:

```
husky - command not found
```

**Solution**:

```bash
# Reinstall husky and prepare hooks
npm install husky --save-dev
npm run prepare

# Make sure hooks are executable (Linux/Mac)
chmod +x .husky/pre-commit
```

**Prevention**: Run `npm run prepare` after fresh clones.

## TypeScript Issues

### Issue: "Cannot find module" errors with project references

**Symptoms**:

```
error TS2307: Cannot find module '@shared/types' or its corresponding type declarations
```

**Solution**:

```bash
# 1. Build all TypeScript projects
npm run type-check

# 2. Check tsconfig.json references
# Ensure paths are correct:
{
  "references": [
    { "path": "./frontend" },
    { "path": "./backend" },
    { "path": "./shared" }
  ]
}

# 3. Clear TypeScript cache
find . -name "*.tsbuildinfo" -delete
npm run type-check
```

**Root Cause**: Project references need to be built in dependency order.

### Issue: Slow TypeScript compilation

**Symptoms**:

- Build takes longer than 30 seconds
- VS Code becomes unresponsive during type checking

**Solution**:

```bash
# 1. Enable incremental compilation (should already be configured)
# Check tsconfig.json has:
{
  "compilerOptions": {
    "incremental": true,
    "composite": true
  }
}

# 2. Use build mode instead of regular tsc
npm run type-check  # Uses tsc --build

# 3. Exclude unnecessary files
# Add to tsconfig.json:
{
  "exclude": [
    "node_modules",
    "dist",
    "build",
    "coverage"
  ]
}
```

**Optimization**: Consider using `skipLibCheck: true` for faster builds.

### Issue: Type imports not working across workspaces

**Symptoms**:

```typescript
// This doesn't work:
import { UserType } from '@shared/types'
```

**Solution**:

```bash
# 1. Check shared package.json exports
{
  "name": "@shared/types",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    }
  }
}

# 2. Build shared workspace
cd shared && npm run build

# 3. Use relative imports as fallback
import { UserType } from '../../../shared/src/types'
```

**Best Practice**: Always use the workspace name for imports when possible.

## ESLint Issues

### Issue: ESLint rules conflicting with Prettier

**Symptoms**:

```
Error: Conflicting rules between ESLint and Prettier
```

**Solution**:

```bash
# 1. Ensure prettier config comes last in .eslintrc.js
{
  "extends": [
    "eslint:recommended",
    "@typescript-eslint/recommended",
    "prettier"  // Must be last!
  ]
}

# 2. Check for conflicting rules
npx eslint-config-prettier src/index.ts

# 3. Remove manual formatting rules from ESLint config
```

**Prevention**: Never add formatting rules to ESLint when using Prettier.

### Issue: ESLint not working in VS Code

**Symptoms**:

- No ESLint errors shown in VS Code
- ESLint extension shows "ESLint is disabled"

**Solution**:

```bash
# 1. Check VS Code settings
{
  "eslint.workingDirectories": ["frontend", "backend", "shared"],
  "eslint.validate": ["javascript", "typescript", "vue"]
}

# 2. Restart ESLint server
# Cmd/Ctrl + Shift + P → "ESLint: Restart ESLint Server"

# 3. Check ESLint configuration
npx eslint --debug src/
```

**Common Cause**: ESLint needs to know about workspace structure.

### Issue: ESLint performance is slow

**Symptoms**:

- Linting takes more than 10 seconds
- VS Code becomes sluggish

**Solution**:

```bash
# 1. Add .eslintignore file
node_modules/
dist/
build/
coverage/
*.min.js

# 2. Limit file patterns
npx eslint "src/**/*.{ts,vue,js}" --ignore-pattern "**/*.d.ts"

# 3. Use ESLint cache
npx eslint --cache src/
```

**Optimization**: Consider disabling rules that require type information if not needed.

## Prettier Issues

### Issue: Prettier not formatting on save

**Symptoms**:

- Files not auto-formatted in VS Code
- Manual formatting required

**Solution**:

```json
// Check VS Code settings.json
{
	"editor.formatOnSave": true,
	"editor.defaultFormatter": "esbenp.prettier-vscode",
	"[typescript]": {
		"editor.defaultFormatter": "esbenp.prettier-vscode"
	},
	"[vue]": {
		"editor.defaultFormatter": "esbenp.prettier-vscode"
	}
}
```

**Alternative**: Use Cmd/Ctrl + Shift + I to manually format.

### Issue: Inconsistent formatting across files

**Symptoms**:

- Some files use spaces, others use tabs
- Mixed quote styles

**Solution**:

```bash
# 1. Format entire project
npm run format

# 2. Check .prettierrc.json configuration
{
  "useTabs": true,
  "singleQuote": true,
  "semi": false,
  "trailingComma": "es5"
}

# 3. Clear editor settings that override Prettier
# Remove these from VS Code settings:
# "editor.insertSpaces"
# "editor.tabSize" (if different from Prettier)
```

**Prevention**: Let Prettier handle all formatting decisions.

## Git Hooks Issues

### Issue: Pre-commit hooks failing

**Symptoms**:

```
husky - pre-commit hook exited with code 1
```

**Solution**:

```bash
# 1. Check what's failing
npm run lint
npm run format:check
npm run type-check

# 2. Fix issues before committing
npm run lint:fix
npm run format

# 3. For emergency commits (use sparingly)
git commit --no-verify -m "emergency fix"
```

**Debug**: Check `.husky/pre-commit` file contents and permissions.

### Issue: Lint-staged processing wrong files

**Symptoms**:

- Linting files that aren't staged
- Missing files that should be processed

**Solution**:

```bash
# 1. Check lint-staged configuration
{
  "lint-staged": {
    "*.{ts,vue,js}": ["eslint --fix", "prettier --write"],
    "*.{json,md,yml,yaml}": ["prettier --write"]
  }
}

# 2. Test lint-staged manually
npx lint-staged

# 3. Stage files explicitly
git add src/components/MyComponent.vue
```

**Note**: Lint-staged only processes staged files.

## VS Code Issues

### Issue: TypeScript IntelliSense not working

**Symptoms**:

- No autocomplete for imports
- Type errors not shown
- "Cannot find module" in imports that work

**Solution**:

```bash
# 1. Restart TypeScript server
# Cmd/Ctrl + Shift + P → "TypeScript: Restart TS Server"

# 2. Check workspace trust
# Ensure VS Code trusts the workspace folder

# 3. Verify TypeScript version
# Use workspace TypeScript version, not global

# 4. Check .vscode/settings.json
{
  "typescript.preferences.includePackageJsonAutoImports": "on",
  "typescript.suggest.autoImports": true
}
```

**Common Fix**: Reload VS Code window (Cmd/Ctrl + R).

### Issue: Extensions not working properly

**Symptoms**:

- Prettier not formatting
- ESLint not showing errors
- Vue files showing errors

**Solution**:

```bash
# 1. Check installed extensions
# Ensure these are installed:
# - Prettier - Code formatter
# - ESLint
# - Vue Language Features (Volar)

# 2. Check extension settings
# Extensions → ESLint → Extension Settings
# Ensure "ESLint: Enable" is checked

# 3. Reset extension host
# Cmd/Ctrl + Shift + P → "Developer: Reload Window With Extensions Disabled"
# Then re-enable extensions one by one
```

**Prevention**: Use workspace extension recommendations.

## Development Workflow Issues

### Issue: Build failures after pulling changes

**Symptoms**:

```
Module not found: Can't resolve '@shared/types'
error TS2307: Cannot find module
```

**Solution**:

```bash
# 1. Clean and reinstall
rm -rf node_modules package-lock.json
npm install

# 2. Rebuild shared dependencies
cd shared && npm run build

# 3. Clear TypeScript cache
find . -name "*.tsbuildinfo" -delete
npm run type-check

# 4. Restart development servers
npm run dev
```

**Best Practice**: Always run these commands after pulling major changes.

### Issue: Hot reload not working

**Symptoms**:

- Changes not reflected in browser
- Need to manually refresh

**Solution**:

```bash
# Frontend (Vite)
# 1. Check if dev server is running on correct port
npm run dev --workspace=frontend

# 2. Clear browser cache
# 3. Check for TypeScript errors that block compilation

# Backend (NestJS)
# 1. Ensure nodemon/ts-node-dev is configured
# 2. Check for syntax errors in recent changes
```

**Debug**: Check console for error messages.

### Issue: Tests not running

**Symptoms**:

```
No tests found
Jest configuration error
```

**Solution**:

```bash
# 1. Check if test files exist and are named correctly
# - *.test.ts
# - *.spec.ts
# - __tests__/ directory

# 2. Verify test configuration
# Check package.json scripts
# Check jest.config.js or vitest.config.ts

# 3. Run tests with verbose output
npm test -- --verbose

# 4. Clear test cache
npm test -- --clearCache
```

**Check**: Ensure test files follow naming conventions.

## Performance Issues

### Issue: Slow development startup

**Symptoms**:

- `npm run dev` takes more than 30 seconds
- High CPU usage during development

**Solution**:

```bash
# 1. Check for unnecessary file watching
# Exclude large directories in tsconfig.json:
{
  "exclude": ["node_modules", "dist", "coverage"]
}

# 2. Optimize TypeScript compilation
# Use project references properly
# Enable incremental compilation

# 3. Check for conflicting processes
# Kill other development servers
# Close unnecessary browser tabs
```

**Monitor**: Use Activity Monitor/Task Manager to identify resource usage.

### Issue: Large bundle sizes

**Symptoms**:

- Frontend build takes too long
- Bundle size warnings

**Solution**:

```bash
# 1. Analyze bundle
npm run build --workspace=frontend
npx vite-bundle-analyzer dist/

# 2. Check for unnecessary imports
# Import only what you need:
import { specific } from 'library'
# Not:
import * as everything from 'library'

# 3. Optimize shared dependencies
# Only export what's needed from shared workspace
```

**Tools**: Use bundle analyzers to identify optimization opportunities.

## Emergency Procedures

### Complete Reset

When everything is broken:

```bash
# 1. Clean everything
rm -rf node_modules package-lock.json
rm -rf frontend/node_modules backend/node_modules shared/node_modules
find . -name "*.tsbuildinfo" -delete

# 2. Fresh install
npm install

# 3. Rebuild everything
npm run type-check
npm run build

# 4. Test basic functionality
npm run lint
npm run format:check
npm test
```

### Bypass All Checks (Emergency Only)

```bash
# Commit without hooks
git commit --no-verify -m "emergency commit"

# Skip ESLint errors
npm run build -- --no-lint

# Skip TypeScript errors (not recommended)
# Add to tsconfig.json temporarily:
{
  "compilerOptions": {
    "skipLibCheck": true,
    "noEmitOnError": false
  }
}
```

**Important**: Always fix the underlying issues after the emergency.

## Getting Help

### Before Asking for Help

1. **Check this guide**: Look for your specific error message
2. **Check logs**: Look at full error messages, not just summaries
3. **Try basic fixes**: Clean install, restart development servers
4. **Isolate the issue**: Can you reproduce it in a fresh clone?

### When Asking for Help

Provide this information:

```bash
# Environment info
node --version
npm --version
git --version

# Error context
npm run lint 2>&1 | head -20
npm run type-check 2>&1 | head -20

# Configuration check
cat .eslintrc.js
cat tsconfig.json
cat package.json
```

### Escalation Path

1. **Self-help**: Use this troubleshooting guide
2. **Team chat**: Ask in development channel
3. **Create issue**: For configuration bugs or improvements
4. **Pair programming**: For complex issues requiring investigation

## Prevention

### Best Practices

1. **Regular updates**: Keep dependencies current
2. **Clean commits**: Use pre-commit hooks
3. **Document changes**: Update this guide when you solve new issues
4. **Share knowledge**: Help teammates with similar issues

### Monitoring

Set up alerts for:

- Build failures
- Dependency vulnerabilities
- Performance degradation
- Configuration drift

## Resources

### External Documentation

- [TypeScript Project References](https://www.typescriptlang.org/docs/handbook/project-references.html)
- [ESLint Configuration](https://eslint.org/docs/user-guide/configuring/)
- [Prettier Configuration](https://prettier.io/docs/en/configuration.html)
- [VS Code Settings](https://code.visualstudio.com/docs/getstarted/settings)

### Internal Resources

- [Developer Guide](./DEVELOPER_GUIDE.md)
- [Configuration Documentation](./CONFIGURATION.md)
- [Code Style Guide](./CODE_STYLE.md)

### Team Contacts

- **Configuration Issues**: DevOps team
- **TypeScript Problems**: Senior developers
- **Build Issues**: Platform team
- **VS Code Help**: Developer experience team
