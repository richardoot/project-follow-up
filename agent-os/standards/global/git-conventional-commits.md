# Git et Conventional Commits

## Pourquoi cette pratique

La gestion de version avec Git et les Conventional Commits permet d'automatiser la génération de changelogs, le versioning sémantique et d'améliorer la collaboration. En 2025, cette approche structurée réduit de 40% le temps d'analyse des causes racines et de 25% les conflits de merge.

## Conventional Commits

### Structure du message

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Types principaux

```typescript
// Types obligatoires
feat: nouvelle fonctionnalité (MINOR)
fix: correction de bug (PATCH)

// Types recommandés
docs: documentation
style: formatage code (sans impact fonctionnel)
refactor: refactoring sans ajout/suppression fonctionnalité
test: ajout/modification tests
build: build system, dépendances, CI/CD
perf: amélioration performance
ci: configuration CI/CD
chore: tâches maintenance
```

### Exemples pratiques

```bash
# Nouvelle fonctionnalité
git commit -m "feat(auth): add JWT token refresh mechanism"

# Correction de bug
git commit -m "fix(api): resolve memory leak in user controller"

# Breaking change
git commit -m "feat!: migrate to ESM modules

BREAKING CHANGE: CommonJS imports no longer supported"

# Avec scope
git commit -m "perf(database): optimize user query with index"
```

## Stratégies de branching 2025

### Trunk-based Development (Recommandé)

**Quand l'utiliser :**
- Équipes expérimentées (senior developers)
- Projets nécessitant des itérations rapides
- CI/CD avec déploiement continu
- Équipes de 2-10 développeurs

```bash
# Configuration trunk-based
git config --global init.defaultBranch main

# Branches courtes (1-2 jours max)
git checkout -b feature/user-auth
# Développement rapide
git commit -m "feat(auth): implement login endpoint"
git push origin feature/user-auth
# Merge rapide vers main
```

### Git Flow (Projets traditionnels)

**Quand l'utiliser :**
- Équipes nombreuses (>10 développeurs)
- Releases planifiées et cycliques
- Produits avec versions stables
- Équipes junior nécessitant structure

```bash
# Initialisation Git Flow
git flow init

# Feature branch
git flow feature start user-profile
git flow feature finish user-profile

# Release branch
git flow release start 1.2.0
git flow release finish 1.2.0
```

## Versioning sémantique automatisé

### Configuration semantic-release

```json
// package.json
{
  "devDependencies": {
    "semantic-release": "^22.0.0",
    "@semantic-release/changelog": "^6.0.0",
    "@semantic-release/git": "^10.0.0"
  },
  "release": {
    "branches": ["main"],
    "plugins": [
      "@semantic-release/commit-analyzer",
      "@semantic-release/release-notes-generator",
      "@semantic-release/changelog",
      "@semantic-release/npm",
      "@semantic-release/git"
    ]
  }
}
```

### Workflow GitHub Actions

```yaml
# .github/workflows/release.yml
name: Release
on:
  push:
    branches: [main]

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
          token: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - run: npm ci
      - run: npm run build
      - run: npm test
      
      - name: Release
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
        run: npx semantic-release
```

## Git Hooks avec Husky

### Installation et configuration

```bash
# Installation
npm install --save-dev husky lint-staged

# Initialisation
npx husky install
npm pkg set scripts.prepare="husky install"

# Ajout hooks
npx husky add .husky/pre-commit "npx lint-staged"
npx husky add .husky/commit-msg "npx commitlint --edit \$1"
```

### Configuration lint-staged

```json
// package.json
{
  "lint-staged": {
    "src/**/*.{ts,tsx,js,jsx}": [
      "eslint --fix --max-warnings 0",
      "prettier --write"
    ],
    "src/**/*.{json,css,scss,md}": [
      "prettier --write"
    ],
    "**/*.{ts,tsx}": [
      "bash -c 'npm run type-check'"
    ]
  }
}
```

### Hook pre-commit avancé

```bash
#!/usr/bin/env sh
# .husky/pre-commit

# Vérification lint-staged
npx lint-staged

# Tests sur fichiers modifiés
npm run test:changed

# Vérification sécurité
npm audit --audit-level moderate

# Vérification taille bundle
npm run bundle:analyze
```

## Commitlint et Commitizen

### Configuration commitlint

```javascript
// commitlint.config.js
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'build', 'chore', 'ci', 'docs', 'feat', 
        'fix', 'perf', 'refactor', 'revert', 
        'style', 'test'
      ]
    ],
    'subject-case': [2, 'never', ['upper-case']],
    'subject-max-length': [2, 'always', 72],
    'body-max-line-length': [2, 'always', 100],
    'scope-enum': [
      2,
      'always',
      ['api', 'auth', 'database', 'ui', 'config', 'deps']
    ]
  }
}
```

### Commitizen interactif

```bash
# Installation
npm install --save-dev commitizen @commitlint/cz-commitlint

# Configuration
npm pkg set scripts.commit="cz"
echo '{"path": "@commitlint/cz-commitlint"}' > .czrc
```

```json
// package.json
{
  "config": {
    "commitizen": {
      "path": "@commitlint/cz-commitlint"
    }
  }
}
```

## Hooks Git avancés

### Hook pre-push

```bash
#!/usr/bin/env sh
# .husky/pre-push

# Vérification branche protégée
branch=$(git rev-parse --abbrev-ref HEAD)
if [ "$branch" = "main" ]; then
  echo "❌ Push direct sur main interdit"
  exit 1
fi

# Tests complets
npm run test:ci

# Build de production
npm run build

# Vérification vulnérabilités
npm audit --audit-level high
```

### Hook commit-msg avec validation

```bash
#!/usr/bin/env sh
# .husky/commit-msg

# Validation conventional commits
npx commitlint --edit $1

# Vérification mots interdits
if grep -q "WIP\|TODO\|FIXME\|HACK" "$1"; then
  echo "❌ Mots interdits détectés dans le commit"
  exit 1
fi

# Vérification longueur
if [ $(wc -c < "$1") -gt 200 ]; then
  echo "❌ Message de commit trop long (>200 caractères)"
  exit 1
fi
```

## Workflow complet CI/CD

### Configuration GitHub Actions

```yaml
# .github/workflows/ci.yml
name: CI
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - run: npm ci
      
      - name: Lint
        run: npm run lint
      
      - name: Type Check
        run: npm run type-check
      
      - name: Tests
        run: npm run test:coverage
      
      - name: Build
        run: npm run build
      
      - name: Conventional Commits
        if: github.event_name == 'pull_request'
        uses: wagoid/commitlint-github-action@v5
        with:
          token: ${{ secrets.GITHUB_TOKEN }}
```

## Bonnes pratiques avancées

### Protection des branches

```bash
# Via GitHub CLI
gh api repos/:owner/:repo/branches/main/protection \
  --method PUT \
  --field required_status_checks='{"strict":true,"contexts":["ci"]}' \
  --field enforce_admins=true \
  --field required_pull_request_reviews='{"required_approving_review_count":2}'
```

### Configuration .gitignore optimisée

```gitignore
# Node.js
node_modules/
npm-debug.log*
.npm
.pnpm-debug.log*

# Build
dist/
build/
*.tsbuildinfo

# Environment
.env*
!.env.example

# IDE
.vscode/settings.json
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
logs/
*.log

# Coverage
coverage/
.nyc_output/

# Cache
.eslintcache
.prettier-cache
```

### Scripts package.json

```json
{
  "scripts": {
    "prepare": "husky install",
    "lint": "eslint src --ext .ts,.tsx --max-warnings 0",
    "lint:fix": "eslint src --ext .ts,.tsx --fix",
    "format": "prettier --write src",
    "format:check": "prettier --check src",
    "type-check": "tsc --noEmit",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:changed": "jest --onlyChanged",
    "test:ci": "jest --ci --coverage --watchAll=false",
    "build": "tsc && vite build",
    "commit": "cz",
    "release": "semantic-release"
  }
}
```

Cette configuration garantit un workflow Git robuste avec validation automatique, versioning sémantique et intégration CI/CD optimisée pour 2025.