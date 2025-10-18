# ESLint & Prettier Code Quality Standards

## ESLint Configuration & Setup

**Use ESLint v9+ with flat config system.**  
Migrate to the new flat config format which became the default in ESLint v9.  

*Why?* Flat config provides better performance, clearer configuration, and will be the only supported format in ESLint v10.

**Example:**
```javascript
// eslint.config.js
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettierRecommended from 'eslint-plugin-prettier/recommended';

export default [
  {
    ignores: ['dist/', 'node_modules/', '**/*.d.ts', 'coverage/'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  prettierRecommended, // Must be last
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/prefer-const': 'error',
    },
  },
];
```

**Configure TypeScript integration properly.**  
Use typescript-eslint v8+ with proper parser configuration for optimal type checking.  

*Why?* Provides comprehensive TypeScript support with performance optimizations and better error reporting.

**Example:**
```javascript
// eslint.config.js for TypeScript projects
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        project: './tsconfig.json',
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': 'error',
      '@typescript-eslint/explicit-function-return-type': 'warn',
    },
  },
];
```

## Prettier Integration & Conflict Resolution

**Use eslint-config-prettier to disable conflicting rules.**  
Install and configure to automatically disable ESLint rules that conflict with Prettier.  

*Why?* Eliminates formatting conflicts and ensures consistent code style across tools.

**Example:**
```bash
npm install --save-dev eslint-config-prettier eslint-plugin-prettier
```

```javascript
// eslint.config.js
import eslintConfigPrettier from 'eslint-config-prettier/flat';

export default [
  // other configs
  eslintConfigPrettier, // Must be last to override conflicts
];
```

**Configure Prettier with consistent settings.**  
Align Prettier settings with team preferences and project requirements.  

*Why?* Ensures consistent formatting across the entire codebase and development team.

**Example:**
```json
// .prettierrc
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false
}
```

## IDE Integration

**Configure VS Code for optimal developer experience.**  
Set up workspace settings for consistent formatting and linting across team members.  

*Why?* Provides immediate feedback and automatic formatting, reducing manual code style maintenance.

**Example:**
```json
// .vscode/settings.json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "[javascript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

**Include recommended extensions.**  
Define workspace extension recommendations for consistent tooling.  

*Why?* Ensures all team members have the necessary tools installed for optimal development experience.

**Example:**
```json
// .vscode/extensions.json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "editorconfig.editorconfig"
  ]
}
```

## CI/CD Integration

**Implement automated code quality checks.**  
Run ESLint and Prettier checks in CI/CD pipelines to enforce code standards.  

*Why?* Prevents style violations from reaching production and maintains consistent code quality.

**Example:**
```yaml
# .github/workflows/code-quality.yml
name: Code Quality Check
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  lint-and-format:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run Prettier check
        run: npm run format:check
      
      - name: Run ESLint
        run: npm run lint
      
      - name: Run type check
        run: npm run type-check
```

**Configure package.json scripts consistently.**  
Define standard scripts for linting, formatting, and type checking across projects.  

*Why?* Provides predictable commands for development workflows and CI/CD integration.

**Example:**
```json
{
  "scripts": {
    "lint": "eslint . --fix",
    "lint:check": "eslint .",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "type-check": "tsc --noEmit"
  }
}
```

## Performance Optimization

**Enable ESLint caching for large codebases.**  
Use ESLint's built-in caching to improve performance on subsequent runs.  

*Why?* Significantly reduces linting time for large projects by only processing changed files.

**Example:**
```bash
# Enable caching
eslint . --cache --cache-location .eslintcache

# Include in package.json
{
  "scripts": {
    "lint": "eslint . --cache --fix"
  }
}
```

**Consider Biome.js for performance-critical projects.**  
Evaluate Biome.js as a unified linting and formatting solution for large codebases.  

*Why?* Provides 80% faster build pipelines compared to ESLint + Prettier combination.

**Example:**
```json
// biome.json
{
  "$schema": "https://biomejs.dev/schemas/1.4.1/schema.json",
  "organizeImports": {
    "enabled": true
  },
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true
    }
  },
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "indentWidth": 2
  }
}
```

## Team Configuration Sharing

**Create shareable configurations for consistency.**  
Develop organization-specific ESLint configurations as npm packages.  

*Why?* Ensures consistent coding standards across all projects and reduces configuration maintenance.

**Example:**
```javascript
// @company/eslint-config/index.js
module.exports = {
  extends: [
    '@eslint/js/recommended',
    '@typescript-eslint/recommended',
    'prettier',
  ],
  rules: {
    // Company-specific rules
    'no-console': 'warn',
    'prefer-const': 'error',
  },
};
```

**Version control configuration files.**  
Include ESLint, Prettier, and IDE configuration files in version control.  

*Why?* Ensures all team members use identical settings and prevents configuration drift.

**Files to include:**
- `eslint.config.js`
- `.prettierrc`
- `.prettierignore`
- `.vscode/settings.json`
- `.vscode/extensions.json`

## Custom Rule Development

**Implement project-specific rules when needed.**  
Create custom ESLint rules for organization-specific coding standards.  

*Why?* Enforces domain-specific patterns and conventions that generic rules cannot cover.

**Example:**
```javascript
// rules/no-direct-mongoose-import.js
module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow direct mongoose imports, use database service instead',
    },
    fixable: 'code',
  },
  create(context) {
    return {
      ImportDeclaration(node) {
        if (node.source.value === 'mongoose') {
          context.report({
            node,
            message: 'Use database service instead of direct mongoose import',
          });
        }
      },
    };
  },
};
```

**Test custom rules thoroughly.**  
Write comprehensive tests for custom ESLint rules using RuleTester.  

*Why?* Ensures rules work correctly and don't produce false positives or miss violations.

**Example:**
```javascript
const RuleTester = require('eslint').RuleTester;
const rule = require('../rules/no-direct-mongoose-import');

const ruleTester = new RuleTester({
  parserOptions: { ecmaVersion: 2023, sourceType: 'module' },
});

ruleTester.run('no-direct-mongoose-import', rule, {
  valid: [
    "import { DatabaseService } from './database.service';",
  ],
  invalid: [
    {
      code: "import mongoose from 'mongoose';",
      errors: [{ message: 'Use database service instead of direct mongoose import' }],
    },
  ],
});
```

## Error Handling & Debugging

**Configure proper error reporting.**  
Set up ESLint to provide clear, actionable error messages and suggestions.  

*Why?* Helps developers understand and fix issues quickly, improving development velocity.

**Example:**
```javascript
// eslint.config.js
export default [
  {
    rules: {
      'no-unused-vars': ['error', { 
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_'
      }],
      '@typescript-eslint/no-explicit-any': ['warn', {
        fixToUnknown: true,
        ignoreRestArgs: true
      }],
    },
  },
];
```

**Handle legacy code with staged migration.**  
Implement ESLint overrides for legacy code while maintaining standards for new code.  

*Why?* Allows gradual improvement of code quality without blocking development on existing features.

**Example:**
```javascript
// eslint.config.js
export default [
  {
    files: ['legacy/**/*.js'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'no-var': 'off',
    },
  },
  {
    files: ['src/**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'prefer-const': 'error',
    },
  },
];
```