module.exports = {
  extends: ['../configs/eslint/nestjs.cjs'],
  ignorePatterns: [
    'node_modules',
    'dist',
    'test',
    '**/*.test.ts',
    '**/*.spec.ts',
  ],
};
