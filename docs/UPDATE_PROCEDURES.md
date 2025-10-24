# Configuration Update Procedures

## Overview

This document provides step-by-step procedures for safely updating configurations in the monorepo. Following these procedures ensures changes are tested, validated, and properly communicated to the team.

## General Update Principles

### 1. Incremental Changes

- Update one configuration at a time
- Test each change thoroughly before proceeding
- Document the rationale for each change

### 2. Testing Strategy

- Test on local development environment first
- Validate in CI/CD pipeline
- Get team review before merging

### 3. Communication

- Notify team of breaking changes in advance
- Document all changes in commit messages
- Update relevant documentation

### 4. Rollback Plan

- Always have a rollback strategy
- Keep backup of working configurations
- Test rollback procedures

## TypeScript Configuration Updates

### Updating TypeScript Version

**Frequency**: Quarterly or as needed for security/features

**Procedure**:

1. **Check compatibility**:

   ```bash
   # Check current version
   npx tsc --version

   # Check for updates
   npm outdated typescript

   # Review TypeScript release notes
   # https://www.typescriptlang.org/docs/handbook/release-notes/
   ```

2. **Create update branch**:

   ```bash
   git checkout -b chore/typescript-update-v5.x
   ```

3. **Update TypeScript**:

   ```bash
   # Update root dependency
   npm install typescript@latest --save-dev

   # Update workspace dependencies if needed
   npm update typescript --workspaces
   ```

4. **Test compilation**:

   ```bash
   # Clean previous builds
   find . -name "*.tsbuildinfo" -delete

   # Test compilation
   npm run type-check

   # Test each workspace
   npm run build --workspace=frontend
   npm run build --workspace=backend
   npm run build --workspace=shared
   ```

5. **Validate changes**:

   ```bash
   # Run all tests
   npm test

   # Check for new TypeScript errors
   npm run lint

   # Verify VS Code integration
   # Open project in VS Code and check for issues
   ```

6. **Update documentation**:
   - Update version requirements in README
   - Note any breaking changes in CHANGELOG
   - Update this procedure if needed

### Updating TypeScript Compiler Options

**Procedure**:

1. **Plan the change**:
   - Identify which options to change
   - Research impact of the change
   - Determine if change is breaking

2. **Update base configuration**:

   ```bash
   # Edit configs/typescript/base.json
   {
     "compilerOptions": {
       "newOption": "newValue"
     }
   }
   ```

3. **Test incrementally**:

   ```bash
   # Test shared workspace first
   cd shared && npm run type-check

   # Then backend
   cd ../backend && npm run type-check

   # Finally frontend
   cd ../frontend && npm run type-check
   ```

4. **Update workspace configs if needed**:
   - Check if workspaces need specific overrides
   - Update workspace tsconfig.json files accordingly

### Adding New TypeScript Project References

**When**: Adding new workspace or reorganizing project structure

**Procedure**:

1. **Update root tsconfig.json**:

   ```json
   {
   	"references": [
   		{ "path": "./frontend" },
   		{ "path": "./backend" },
   		{ "path": "./shared" },
   		{ "path": "./new-workspace" }
   	]
   }
   ```

2. **Create workspace tsconfig.json**:

   ```json
   {
   	"extends": "../configs/typescript/base.json",
   	"compilerOptions": {
   		"composite": true,
   		"rootDir": "src",
   		"outDir": "dist"
   	},
   	"include": ["src/**/*"],
   	"references": [{ "path": "../shared" }]
   }
   ```

3. **Test build order**:
   ```bash
   npm run type-check
   ```

## ESLint Configuration Updates

### Updating ESLint Version

**Frequency**: Monthly or as needed

**Procedure**:

1. **Check for updates**:

   ```bash
   npm outdated eslint
   npm outdated @typescript-eslint/eslint-plugin
   npm outdated @typescript-eslint/parser
   ```

2. **Update dependencies**:

   ```bash
   npm update eslint @typescript-eslint/eslint-plugin @typescript-eslint/parser --save-dev
   ```

3. **Check for rule changes**:

   ```bash
   # Test current configuration
   npm run lint

   # Check for deprecated rules
   npx eslint --print-config src/index.ts
   ```

4. **Update rules if needed**:
   - Review ESLint release notes
   - Update deprecated rules
   - Test new recommended rules

### Adding New ESLint Rules

**Procedure**:

1. **Identify the need**:
   - Code quality issue to address
   - Team coding standard to enforce
   - Security vulnerability to prevent

2. **Research the rule**:
   - Check ESLint documentation
   - Understand rule options
   - Test rule impact on existing code

3. **Update configuration**:

   ```javascript
   // configs/eslint/base.cjs
   module.exports = {
   	// ... existing config
   	rules: {
   		// Add new rule
   		'new-rule-name': 'error',
   		'rule-with-options': ['error', { option: 'value' }],
   	},
   }
   ```

4. **Test gradually**:

   ```bash
   # Test on single file first
   npx eslint src/example.ts

   # Test on small directory
   npx eslint src/utils/

   # Test entire project
   npm run lint
   ```

5. **Fix existing violations**:

   ```bash
   # Try auto-fix first
   npm run lint:fix

   # Manual fixes for remaining issues
   # Consider gradual rollout for large changes
   ```

### Updating Workspace-Specific ESLint Rules

**For Vue.js frontend**:

1. **Update vue configuration**:

   ```javascript
   // configs/eslint/vue.cjs
   module.exports = {
   	extends: ['./base.cjs', 'plugin:vue/vue3-recommended'],
   	rules: {
   		'vue/component-name-in-template-casing': ['error', 'PascalCase'],
   	},
   }
   ```

2. **Test Vue-specific files**:
   ```bash
   npx eslint frontend/src/**/*.vue
   ```

**For NestJS backend**:

1. **Update NestJS configuration**:

   ```javascript
   // configs/eslint/nestjs.cjs
   module.exports = {
   	extends: ['./base.cjs'],
   	rules: {
   		'@typescript-eslint/explicit-function-return-type': 'error',
   	},
   }
   ```

2. **Test backend files**:
   ```bash
   npx eslint backend/src/**/*.ts
   ```

## Prettier Configuration Updates

### Updating Prettier Version

**Frequency**: Monthly

**Procedure**:

1. **Update Prettier**:

   ```bash
   npm update prettier --save-dev
   ```

2. **Test formatting**:

   ```bash
   # Check if formatting changes
   npm run format:check

   # Apply new formatting if acceptable
   npm run format
   ```

3. **Check for conflicts**:
   ```bash
   # Ensure no ESLint conflicts
   npm run lint
   ```

### Changing Prettier Rules

**Important**: Prettier rule changes affect entire codebase formatting.

**Procedure**:

1. **Plan the change**:
   - Discuss with team first
   - Consider impact on git history
   - Plan rollout strategy

2. **Update configuration**:

   ```json
   {
   	"useTabs": true,
   	"singleQuote": true,
   	"semi": false,
   	"trailingComma": "es5",
   	"newOption": "newValue"
   }
   ```

3. **Test on sample files**:

   ```bash
   # Test on single file
   npx prettier --write src/example.ts

   # Check the diff
   git diff src/example.ts
   ```

4. **Format entire codebase**:

   ```bash
   # Create dedicated commit for formatting
   npm run format
   git add .
   git commit -m "style: update prettier formatting rules"
   ```

5. **Communicate to team**:
   - Send announcement about formatting change
   - Ask team to pull and reformat their branches
   - Provide merge conflict resolution guidance

## VS Code Configuration Updates

### Updating VS Code Settings

**Procedure**:

1. **Update settings**:

   ```json
   // .vscode/settings.json
   {
   	"existing.setting": "value",
   	"new.setting": "newValue"
   }
   ```

2. **Test in VS Code**:
   - Reload VS Code window
   - Test formatting and linting
   - Verify TypeScript integration

3. **Document changes**:
   - Update DEVELOPER_GUIDE.md if needed
   - Notify team of new features

### Adding VS Code Extensions

**Procedure**:

1. **Evaluate extension**:
   - Check compatibility with existing setup
   - Verify it doesn't conflict with current extensions
   - Test on team member's machine

2. **Add to recommendations**:

   ```json
   // .vscode/extensions.json
   {
   	"recommendations": ["existing.extension", "new.extension-id"]
   }
   ```

3. **Update documentation**:
   - Add to DEVELOPER_GUIDE.md
   - Explain extension purpose and usage

## Dependency Updates

### Regular Dependency Updates

**Frequency**: Weekly (automated), reviewed monthly

**Automated Process** (via GitHub Actions):

```yaml
# .github/workflows/dependency-updates.yml
name: Dependency Updates
on:
  schedule:
    - cron: '0 0 * * 1' # Weekly on Monday
```

**Manual Review Process**:

1. **Review automated PRs**:
   - Check for breaking changes
   - Review changelogs
   - Test locally if needed

2. **Batch compatible updates**:

   ```bash
   # Update all patch versions
   npm update

   # Update specific packages
   npm install package@latest
   ```

3. **Test thoroughly**:
   ```bash
   npm run lint
   npm run type-check
   npm run test
   npm run build
   ```

### Major Version Updates

**Procedure**:

1. **Plan the update**:
   - Review breaking changes
   - Estimate effort required
   - Schedule update window

2. **Create update branch**:

   ```bash
   git checkout -b chore/major-update-package-name
   ```

3. **Update incrementally**:

   ```bash
   # Update one major dependency at a time
   npm install package@next-major-version
   ```

4. **Fix breaking changes**:
   - Follow migration guides
   - Update code to use new APIs
   - Run tests frequently

5. **Validate thoroughly**:
   - Full test suite
   - Manual testing
   - Performance testing if applicable

## Git Hooks Updates

### Updating Husky

**Procedure**:

1. **Update Husky**:

   ```bash
   npm update husky --save-dev
   ```

2. **Reinstall hooks**:

   ```bash
   npm run prepare
   ```

3. **Test hooks**:
   ```bash
   # Test pre-commit hook
   git add .
   git commit -m "test commit"
   ```

### Modifying Pre-commit Hooks

**Procedure**:

1. **Update hook script**:

   ```bash
   # .husky/pre-commit
   #!/usr/bin/env sh
   . "$(dirname -- "$0")/_/husky.sh"

   npx lint-staged
   npm run type-check  # Add new check
   ```

2. **Test hook**:

   ```bash
   # Test with actual commit
   git add test-file.ts
   git commit -m "test hook changes"
   ```

3. **Document changes**:
   - Update DEVELOPER_GUIDE.md
   - Explain new requirements to team

## CI/CD Configuration Updates

### Updating GitHub Actions

**Procedure**:

1. **Update workflow files**:

   ```yaml
   # .github/workflows/ci.yml
   - uses: actions/setup-node@v4 # Update version
     with:
       node-version: '20' # Update Node version
   ```

2. **Test workflow**:
   - Create test PR
   - Verify all jobs pass
   - Check performance impact

3. **Update documentation**:
   - Update node version requirements
   - Document new CI features

### Optimizing CI Performance

**Procedure**:

1. **Identify bottlenecks**:
   - Review CI timing reports
   - Identify slow steps
   - Check cache hit rates

2. **Implement optimizations**:

   ```yaml
   # Add or improve caching
   - uses: actions/cache@v3
     with:
       path: ~/.npm
       key: ${{ runner.os }}-node-${{ hashFiles('**/package-lock.json') }}
   ```

3. **Measure improvements**:
   - Compare before/after timing
   - Monitor cache effectiveness
   - Document optimizations

## Communication Procedures

### Breaking Changes

**Process**:

1. **Advance notice** (1 week minimum):
   - Send team announcement
   - Explain change and rationale
   - Provide migration instructions

2. **Implementation**:
   - Create PR with clear description
   - Include migration guide in PR
   - Schedule team review

3. **Follow-up**:
   - Help team members with migration
   - Update documentation
   - Collect feedback for improvements

### Configuration Changes

**Process**:

1. **Document the change**:
   - Clear commit message
   - Update relevant documentation
   - Include rationale in PR description

2. **Review process**:
   - At least one team member review
   - Test on different environments
   - Verify documentation accuracy

3. **Deployment**:
   - Merge during low-activity time
   - Monitor for issues
   - Be available for questions

## Rollback Procedures

### Quick Rollback

**For immediate issues**:

1. **Revert the change**:

   ```bash
   git revert <commit-hash>
   git push origin main
   ```

2. **Notify team**:
   - Send immediate notification
   - Explain what was reverted
   - Provide timeline for fix

### Configuration Backup

**Before major changes**:

1. **Create backup branch**:

   ```bash
   git checkout -b backup/pre-config-change
   git push origin backup/pre-config-change
   ```

2. **Document backup**:
   - Note what configuration is backed up
   - Include restoration instructions
   - Set expiration date for cleanup

## Validation Checklist

### Before Any Configuration Change

- [ ] Read relevant documentation
- [ ] Understand impact of change
- [ ] Test change locally
- [ ] Create rollback plan
- [ ] Plan team communication

### After Configuration Change

- [ ] All scripts run successfully
- [ ] No new linting errors
- [ ] TypeScript compilation works
- [ ] Tests pass
- [ ] VS Code integration works
- [ ] CI/CD pipeline passes
- [ ] Documentation updated
- [ ] Team notified

### Weekly Maintenance

- [ ] Review dependency update PRs
- [ ] Check for security vulnerabilities
- [ ] Monitor CI/CD performance
- [ ] Review team feedback on tools

### Monthly Review

- [ ] Evaluate new tool versions
- [ ] Review configuration effectiveness
- [ ] Update documentation as needed
- [ ] Plan upcoming improvements

## Tools and Resources

### Useful Commands

```bash
# Check for outdated dependencies
npm outdated

# Security audit
npm audit

# Clean and reinstall
npm ci

# Test specific configuration
npx eslint --print-config src/file.ts

# Check Prettier formatting
npx prettier --debug-check src/

# TypeScript project info
npx tsc --showConfig
```

### External Resources

- [npm update documentation](https://docs.npmjs.com/cli/v8/commands/npm-update)
- [ESLint migration guide](https://eslint.org/docs/user-guide/migrating-to-8.0.0)
- [TypeScript release notes](https://www.typescriptlang.org/docs/handbook/release-notes/)
- [Prettier changelog](https://prettier.io/blog/)

### Internal Resources

- [Configuration Documentation](./CONFIGURATION.md)
- [Troubleshooting Guide](./TROUBLESHOOTING.md)
- [Developer Guide](./DEVELOPER_GUIDE.md)

## Conclusion

Following these procedures ensures that configuration updates are:

- **Safe**: Thoroughly tested before deployment
- **Documented**: Changes are recorded and explained
- **Reversible**: Easy to rollback if issues arise
- **Communicated**: Team is informed of changes

Regular maintenance and careful update procedures keep the development environment stable and productive.
