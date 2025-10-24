# Developer Onboarding Guide

## Welcome to the Project Follow-up Monorepo

This guide will help you get started with development in our full-stack monorepo featuring Vue.js frontend and NestJS backend with comprehensive development tooling.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: Version 18.0.0 or higher
- **npm**: Version 9.0.0 or higher
- **Git**: Latest version
- **VS Code**: Recommended IDE (with extensions)

### Checking Prerequisites

```bash
# Check Node.js version
node --version  # Should be >= 18.0.0

# Check npm version
npm --version   # Should be >= 9.0.0

# Check Git version
git --version   # Any recent version
```

## Quick Start

### 1. Clone and Setup

```bash
# Clone the repository
git clone <repository-url>
cd project-follow-up

# Install all dependencies
npm install

# Initialize git hooks
npm run prepare
```

### 2. Verify Installation

```bash
# Check TypeScript compilation
npm run type-check

# Run linting
npm run lint

# Check code formatting
npm run format:check

# Run tests
npm run test
```

### 3. Start Development

```bash
# Start all workspaces in development mode
npm run dev

# Or start specific workspaces
npm run dev --workspace=frontend
npm run dev --workspace=backend
```

## Project Structure

```
project-follow-up/
├── frontend/                 # Vue.js application
│   ├── src/
│   ├── package.json
│   └── tsconfig.json
├── backend/                  # NestJS application
│   ├── src/
│   ├── package.json
│   └── tsconfig.json
├── shared/                   # Shared utilities and types
│   ├── src/
│   ├── package.json
│   └── tsconfig.json
├── configs/                  # Shared configuration files
│   ├── typescript/
│   │   └── base.json
│   ├── eslint/
│   │   ├── base.cjs
│   │   ├── vue.cjs
│   │   └── nestjs.cjs
│   └── prettier/
├── .github/workflows/        # GitHub Actions CI/CD
├── .vscode/                  # VS Code settings
├── .husky/                   # Git hooks
├── docs/                     # Documentation
└── package.json              # Root workspace configuration
```

## Development Workflow

### Writing Code

1. **Start with types**: Define TypeScript interfaces in the `shared` workspace
2. **Follow naming conventions**: Use consistent naming across the codebase
3. **Import shared types**: Use shared types and utilities from the `shared` workspace
4. **Write tests**: Add tests for new features and bug fixes

### Code Quality

Our setup automatically enforces code quality through:

- **TypeScript**: Static type checking
- **ESLint**: Code linting and best practices
- **Prettier**: Automatic code formatting
- **Husky**: Pre-commit hooks to prevent bad commits

### Daily Workflow

```bash
# 1. Pull latest changes
git pull origin main

# 2. Create feature branch
git checkout -b feature/your-feature-name

# 3. Make your changes
# Edit files...

# 4. Check code quality (automatic on save in VS Code)
npm run lint:fix
npm run format

# 5. Run tests
npm run test

# 6. Commit changes (hooks will run automatically)
git add .
git commit -m "feat: add your feature description"

# 7. Push and create PR
git push origin feature/your-feature-name
```

## VS Code Setup

### Required Extensions

When you open the project in VS Code, you'll be prompted to install recommended extensions:

- **Prettier**: Code formatting
- **ESLint**: Code linting
- **Volar**: Vue.js language support
- **Tailwind CSS IntelliSense**: CSS utilities

### Automatic Configuration

VS Code is pre-configured with:

- Format on save
- Auto-fix ESLint issues on save
- TypeScript auto-imports
- Proper workspace settings

## Working with Workspaces

### Frontend (Vue.js)

```bash
# Navigate to frontend
cd frontend

# Install frontend-specific dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run frontend tests
npm run test
```

### Backend (NestJS)

```bash
# Navigate to backend
cd backend

# Install backend-specific dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run backend tests
npm run test
```

### Shared Utilities

```bash
# Navigate to shared
cd shared

# Build shared package
npm run build

# Watch for changes during development
npm run dev
```

## TypeScript Integration

### Project References

Our TypeScript setup uses project references for:

- Faster compilation
- Better dependency tracking
- Cross-workspace type sharing

### Using Shared Types

```typescript
// In frontend or backend code
import { SharedType, SharedUtility } from '@shared/types'

// Types are automatically available across workspaces
const data: SharedType = {
	// Type-safe properties
}
```

### Building TypeScript

```bash
# Build all TypeScript projects
npm run type-check

# Build in watch mode for development
tsc --build --watch
```

## Linting and Formatting

### ESLint Configuration

- **Base rules**: Defined in `configs/eslint/base.cjs`
- **Vue.js rules**: Extended in `configs/eslint/vue.cjs`
- **NestJS rules**: Extended in `configs/eslint/nestjs.cjs`

### Available Commands

```bash
# Run linting
npm run lint

# Fix auto-fixable issues
npm run lint:fix

# Format all files
npm run format

# Check formatting without fixing
npm run format:check
```

### Manual Tools

```bash
# Lint specific files
npx eslint src/components/MyComponent.vue

# Format specific files
npx prettier --write src/utils/helper.ts
```

## Testing

### Running Tests

```bash
# Run all tests
npm run test

# Run tests in specific workspace
npm run test --workspace=frontend
npm run test --workspace=backend

# Run tests in watch mode
npm run test -- --watch
```

### Writing Tests

Follow these patterns for consistent testing:

```typescript
// Example unit test
import { describe, it, expect } from 'vitest'
import { myFunction } from './myFunction'

describe('myFunction', () => {
	it('should return expected result', () => {
		const result = myFunction('input')
		expect(result).toBe('expected')
	})
})
```

## Git Hooks and Quality Gates

### Pre-commit Hooks

Before each commit, the following checks run automatically:

1. **Linting**: ESLint checks for code quality issues
2. **Formatting**: Prettier ensures consistent formatting
3. **Type checking**: TypeScript validates types
4. **Tests**: Unit tests must pass

### Bypassing Hooks (Emergency Only)

```bash
# Skip pre-commit hooks (use sparingly)
git commit --no-verify -m "emergency fix"
```

## Common Development Patterns

### Adding a New Feature

1. **Plan the types**: Add interfaces to `shared/src/types/`
2. **Backend first**: Implement API endpoints in `backend/src/`
3. **Frontend integration**: Create components in `frontend/src/`
4. **Add tests**: Write unit and integration tests
5. **Update documentation**: Document new features

### Cross-workspace Dependencies

```typescript
// Backend using shared types
import { UserType } from '@shared/types'

@Entity()
export class User implements UserType {
	// Implementation
}

// Frontend using shared types
import { UserType } from '@shared/types'

interface UserProps {
	user: UserType
}
```

### Environment Variables

```bash
# Frontend (.env.local)
VITE_API_BASE_URL=http://localhost:3000

# Backend (.env)
DATABASE_URL=postgresql://user:pass@localhost:5432/db
PORT=3000
```

## Debugging

### VS Code Debugging

Debug configurations are pre-configured for:

- Frontend Vue.js applications
- Backend NestJS applications
- Jest/Vitest tests

### Console Debugging

```bash
# Debug TypeScript compilation
npx tsc --build --verbose

# Debug ESLint rules
npx eslint --debug src/

# Debug Prettier configuration
npx prettier --debug-check src/
```

## Performance Tips

### TypeScript

- Use project references for faster builds
- Enable incremental compilation
- Use `skipLibCheck` for faster type checking

### Development

- Use `npm run dev` for watch mode
- Keep VS Code extensions updated
- Use TypeScript strict mode for better IntelliSense

### Build Optimization

```bash
# Clean build artifacts
npm run clean

# Fresh install (if you encounter issues)
rm -rf node_modules package-lock.json
npm install
```

## Troubleshooting

### Common Issues

1. **TypeScript errors**: Check `tsconfig.json` project references
2. **ESLint conflicts**: Verify workspace-specific configurations
3. **Import errors**: Ensure shared workspace is built
4. **Hook failures**: Check pre-commit hook scripts

### Getting Help

1. Check the [Troubleshooting Guide](./TROUBLESHOOTING.md)
2. Review [Configuration Documentation](./CONFIGURATION.md)
3. Ask in team chat or create an issue

## Next Steps

1. Read the [Configuration Documentation](./CONFIGURATION.md)
2. Review the [Code Style Guide](./CODE_STYLE.md)
3. Explore the [Troubleshooting Guide](./TROUBLESHOOTING.md)
4. Start contributing to the project!

## Resources

- [Vue.js Documentation](https://vuejs.org/)
- [NestJS Documentation](https://nestjs.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [ESLint Rules](https://eslint.org/docs/rules/)
- [Prettier Configuration](https://prettier.io/docs/en/configuration.html)
