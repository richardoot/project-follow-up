// Vue.js-specific ESLint configuration (future use)
export default [
  {
    files: ['**/*.vue'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      parserOptions: {
        parser: '@typescript-eslint/parser'
      }
    },
    rules: {
      // Vue-specific rules will be added when frontend workspace is configured
    }
  }
];