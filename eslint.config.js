// Root ESLint flat configuration
import baseConfig from './configs/eslint/base.config.js';
import typescriptConfig from './configs/eslint/typescript.config.js';
import securityConfig from './configs/eslint/security.config.js';
import performanceConfig from './configs/eslint/performance.config.js';
import importsConfig from './configs/eslint/imports.config.js';

export default [
  // Global ignores
  {
    ignores: [
      '**/node_modules/',
      '**/dist/',
      '**/build/',
      '**/coverage/',
      '**/.next/',
      '**/out/',
      '**/.nuxt/',
      '**/public/build/',
      '**/backend/prisma/client/',
      '**/2025-11-16-new-feature/',
      '**/agent-os/',
      'baseline-*.json',
      'baseline-*.txt',
      'current-eslint-files.txt'
    ]
  },

  // Base configuration for all JavaScript/TypeScript files
  ...baseConfig,

  // TypeScript-specific configuration
  ...typescriptConfig,

  // Security configuration
  ...securityConfig,

  // Performance and code quality configuration
  ...performanceConfig,

  // Import/export management configuration
  ...importsConfig,

  // Root workspace specific rules
  {
    files: ['*.js', '*.mjs', '*.ts'],
    rules: {
      'no-console': 'warn'
    }
  }
];