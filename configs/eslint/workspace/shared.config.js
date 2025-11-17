// Shared libraries ESLint configuration
import perfectionist from 'eslint-plugin-perfectionist';

export default [
  {
    plugins: {
      perfectionist
    },
    rules: {
      ...perfectionist.configs.recommended.rules,
      'perfectionist/sort-imports': ['error', {
        type: 'alphabetical',
        order: 'asc',
        'ignore-case': true,
        'newlines-between': 'always',
        groups: [
          'type',
          'builtin',
          'external',
          'internal-type',
          'internal',
          'parent-type',
          'sibling-type',
          'parent',
          'sibling',
          'index',
          'object',
          'unknown'
        ]
      }],
      'perfectionist/sort-named-imports': ['error', {
        type: 'alphabetical',
        order: 'asc'
      }],
      'perfectionist/sort-exports': ['error', {
        type: 'alphabetical',
        order: 'asc'
      }],
      'perfectionist/sort-interfaces': ['error', {
        type: 'alphabetical',
        order: 'asc',
        'ignore-case': true
      }],
      'perfectionist/sort-object-types': ['error', {
        type: 'alphabetical',
        order: 'asc'
      }]
    }
  }
];