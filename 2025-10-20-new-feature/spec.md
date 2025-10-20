# Project Configuration Setup Specification

## Overview

This specification defines the comprehensive configuration setup for a full-stack monorepo project to improve Developer Experience (DX). The project consists of a Vue.js frontend and NestJS backend with shared configuration for TypeScript, ESLint, and Prettier across both environments.

## Objectives

### Primary Goal
Initialize and configure essential development tools (ESLint, Prettier, TypeScript) to create a consistent, maintainable development environment that enhances productivity and code quality.

### Target Users
- Frontend developers working with Vue.js
- Backend developers working with NestJS
- Full-stack developers working across both environments
- New team members onboarding to the project

### Success Metrics
- Consistent code formatting across all files
- Zero configuration-related linting errors
- Seamless IDE integration with VS Code
- Automated code quality checks in CI/CD pipeline
- Reduced time for code reviews due to consistent formatting

## Technical Requirements

### Project Structure
```
project-root/
├── frontend/                 # Vue.js application
├── backend/                  # NestJS application
├── shared/                   # Shared utilities and types
├── configs/                  # Shared configuration files
│   ├── typescript/
│   ├── eslint/
│   └── prettier/
├── .husky/                   # Pre-commit hooks
├── .github/workflows/        # GitHub Actions
└── package.json              # Root package.json with workspaces
```

### Technology Stack
- **Frontend**: Vue.js with TypeScript
- **Backend**: NestJS with TypeScript
- **Database**: PostgreSQL
- **Package Manager**: npm with workspaces
- **Monorepo Management**: npm workspaces
- **IDE**: VS Code (primary target)
- **CI/CD**: GitHub Actions

## Architecture Decisions

### 1. Monorepo Configuration
- **Decision**: Use npm workspaces for monorepo management
- **Rationale**: Native npm solution, no additional dependencies, good VS Code integration
- **Implementation**: Root package.json with workspaces configuration

### 2. Shared Configuration Strategy
- **Decision**: Centralized configuration files in `/configs` directory
- **Rationale**: Single source of truth, easier maintenance, consistent rules across environments
- **Implementation**: Base configurations extended by workspace-specific configs

### 3. TypeScript Project References
- **Decision**: Use TypeScript project references for cross-workspace type sharing
- **Rationale**: Better build performance, proper dependency tracking, incremental compilation
- **Implementation**: Composite projects with references in tsconfig.json files

## Implementation Details

### TypeScript Configuration

#### Root TypeScript Configuration (`/tsconfig.json`)
```json
{
  "files": [],
  "references": [
    { "path": "./frontend" },
    { "path": "./backend" },
    { "path": "./shared" }
  ],
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true,
    "declarationMap": true,
    "composite": true
  }
}
```

#### Workspace-Specific Configurations
- **Frontend**: Extends root config with Vue.js specific settings
- **Backend**: Extends root config with Node.js specific settings
- **Shared**: Library configuration for shared utilities

### ESLint Configuration

#### Base ESLint Configuration (`/configs/eslint/base.js`)
```javascript
module.exports = {
  root: true,
  env: {
    node: true,
    es2022: true
  },
  extends: [
    'eslint:recommended',
    '@typescript-eslint/recommended',
    'prettier'
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    project: './tsconfig.json'
  },
  plugins: ['@typescript-eslint'],
  rules: {
    // Standard recommended rules without custom modifications
  }
}
```

#### Vue.js Specific Configuration (`/configs/eslint/vue.js`)
```javascript
module.exports = {
  extends: [
    './base.js',
    'plugin:vue/vue3-recommended',
    '@vue/eslint-config-typescript'
  ],
  env: {
    browser: true
  },
  rules: {
    // Vue.js specific rules
  }
}
```

### Prettier Configuration

#### Prettier Configuration (`/.prettierrc.json`)
```json
{
  "useTabs": true,
  "singleQuote": true,
  "semi": false,
  "trailingComma": "es5"
}
```

#### Prettier Ignore (`/.prettierignore`)
```
node_modules/
dist/
build/
coverage/
*.min.js
*.min.css
```

### Package.json Scripts

#### Root Package.json Scripts
```json
{
  "scripts": {
    "dev": "npm run dev --workspaces",
    "build": "npm run build --workspaces",
    "test": "npm run test --workspaces",
    "lint": "eslint . --ext .ts,.vue,.js",
    "lint:fix": "eslint . --ext .ts,.vue,.js --fix",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "type-check": "tsc --build",
    "prepare": "husky install"
  }
}
```

### Pre-commit Hooks with Husky

#### Husky Configuration
```bash
# .husky/pre-commit
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

npm run lint
npm run format:check
npm run type-check
```

#### Lint-staged Configuration
```json
{
  "lint-staged": {
    "*.{ts,vue,js}": [
      "eslint --fix",
      "prettier --write"
    ],
    "*.{json,md,yml,yaml}": [
      "prettier --write"
    ]
  }
}
```

## Configuration Specifications

### VS Code Integration

#### VS Code Settings (`.vscode/settings.json`)
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.preferences.includePackageJsonAutoImports": "on",
  "typescript.suggest.autoImports": true,
  "eslint.workingDirectories": ["frontend", "backend", "shared"]
}
```

#### VS Code Extensions (`.vscode/extensions.json`)
```json
{
  "recommendations": [
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint",
    "vue.volar",
    "bradlc.vscode-tailwindcss"
  ]
}
```

### GitHub Actions Workflows

#### Main CI Workflow (`.github/workflows/ci.yml`)
```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  lint-and-format:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run format:check
      - run: npm run type-check

  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      - run: npm ci
      - run: npm run test

  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      - run: npm ci
      - run: npm run build
```

#### Dependency Updates Workflow (`.github/workflows/dependency-updates.yml`)
```yaml
name: Dependency Updates

on:
  schedule:
    - cron: '0 0 * * 1' # Weekly on Monday

jobs:
  update-dependencies:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      - run: npm update
      - run: npm audit fix
      - uses: peter-evans/create-pull-request@v5
        with:
          title: 'chore: update dependencies'
          body: 'Automated dependency updates'
          branch: 'chore/dependency-updates'
```

## Integration Requirements

### Development Workflow Integration
1. **Local Development**: All configurations must work seamlessly in local development environment
2. **IDE Integration**: VS Code must provide real-time linting and formatting feedback
3. **Git Hooks**: Pre-commit hooks must prevent commits that violate code quality standards
4. **CI/CD Pipeline**: All quality checks must run automatically on pull requests

### Cross-Workspace Compatibility
1. **Shared Types**: TypeScript types must be shareable between frontend and backend
2. **Common Utilities**: Shared utilities must be accessible from both workspaces
3. **Consistent Styling**: Prettier and ESLint rules must apply consistently across all workspaces

### Performance Considerations
1. **Incremental Compilation**: TypeScript project references for faster builds
2. **Parallel Execution**: npm workspaces for parallel script execution
3. **Caching**: Proper cache configuration for CI/CD pipelines

## Success Criteria

### Functional Requirements
- [ ] All TypeScript files compile without errors
- [ ] ESLint passes with zero violations across all workspaces
- [ ] Prettier formatting is consistent across all files
- [ ] Pre-commit hooks prevent non-compliant code from being committed
- [ ] VS Code provides real-time feedback and auto-fixing
- [ ] CI/CD pipeline catches all quality issues

### Non-Functional Requirements
- [ ] Build time improvement of at least 20% with project references
- [ ] Zero configuration overhead for new developers
- [ ] Consistent code formatting reduces code review time by 30%
- [ ] IDE response time remains under 2 seconds for linting feedback

### Acceptance Criteria
1. **Setup Completion**: All configuration files are in place and working
2. **Developer Onboarding**: New developers can start contributing with minimal setup
3. **Quality Assurance**: Code quality standards are automatically enforced
4. **Maintainability**: Configuration is centralized and easy to update
5. **Performance**: Development workflow is smooth and responsive

## Maintenance and Updates

### Regular Maintenance Tasks
- Monthly review of ESLint and Prettier rule updates
- Quarterly TypeScript version updates
- Annual review of VS Code extensions and settings

### Update Strategy
- All configuration updates should be tested in a separate branch
- Breaking changes should be communicated to the team in advance
- Gradual rollout of major configuration changes

## Risk Mitigation

### Potential Issues
1. **Configuration Conflicts**: Workspace-specific configs conflicting with shared configs
2. **Performance Impact**: Heavy linting rules slowing down development
3. **Version Mismatches**: Different versions of tools across environments

### Mitigation Strategies
1. **Testing**: Comprehensive testing of all configurations before deployment
2. **Documentation**: Clear documentation of all configuration decisions
3. **Fallbacks**: Graceful degradation when tools are not available
4. **Monitoring**: Regular monitoring of build and development performance

## Implementation Timeline

### Phase 1: Core Configuration (Week 1)
- Set up TypeScript configuration with project references
- Configure basic ESLint and Prettier rules
- Create root package.json with workspaces

### Phase 2: Development Integration (Week 2)
- Configure VS Code settings and extensions
- Set up Husky pre-commit hooks
- Test local development workflow

### Phase 3: CI/CD Integration (Week 3)
- Create GitHub Actions workflows
- Set up automated dependency updates
- Test full CI/CD pipeline

### Phase 4: Documentation and Training (Week 4)
- Document all configuration decisions
- Create developer onboarding guide
- Conduct team training session

This specification provides a comprehensive roadmap for implementing a robust development configuration that will significantly improve the developer experience and code quality across the full-stack monorepo project.