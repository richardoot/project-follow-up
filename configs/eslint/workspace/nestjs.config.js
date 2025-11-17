// NestJS-specific ESLint configuration
import nestjs from '@darraghor/eslint-plugin-nestjs-typed';
import jest from 'eslint-plugin-jest';
import jestExtended from 'eslint-plugin-jest-extended';

export default [
  {
    plugins: {
      '@darraghor/nestjs-typed': nestjs,
      jest,
      'jest-extended': jestExtended
    },
    rules: {
      // Basic NestJS rules that are commonly available
      '@darraghor/nestjs-typed/injectable-should-be-provided': 'warn',
      '@darraghor/nestjs-typed/api-property-matches-property-optionality': 'warn'
    }
  },
  {
    files: ['**/*.spec.ts', '**/*.test.ts', '**/test/**/*.ts'],
    plugins: {
      jest,
      'jest-extended': jestExtended
    },
    rules: {
      'jest/expect-expect': 'error',
      'jest/no-disabled-tests': 'warn',
      'jest/no-focused-tests': 'error',
      'jest/prefer-to-be': 'error',
      'jest/prefer-to-have-length': 'error',
      'jest/prefer-strict-equal': 'error',
      'jest/valid-describe-callback': 'error',
      'jest/valid-expect': 'error'
    }
  }
];