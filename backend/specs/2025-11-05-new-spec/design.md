# Design Document - Build & Tooling Fix Implementation

## Overview

This document outlines the technical design for fixing critical build and tooling issues that are blocking the development workflow. The approach focuses on minimal, targeted changes to restore functionality without disrupting the existing monorepo architecture.

## Architecture Overview

### Current Architecture (Problem State)

```
Project Root
├── backend/                 # NestJS app (build failing)
│   ├── src/                # TypeScript source
│   ├── dist/               # Missing/empty build output
│   ├── package.json        # Has husky/lint-staged deps
│   └── tsconfig.json       # Extends base config (conflicts)
├── configs/                # Shared configurations
│   └── typescript/
│       └── base.json       # Base TS config (problematic)
├── .husky/                 # Missing - no git hooks
└── package.json           # Root package.json
```

### Target Architecture (Solution State)

```
Project Root
├── backend/                 # NestJS app (build working)
│   ├── src/                # TypeScript source
│   ├── dist/               # Complete build output
│   │   ├── main.js         # Entry point
│   │   └── ...             # All compiled modules
│   ├── package.json        # Dependencies intact
│   └── tsconfig.json       # Optimized overrides
├── configs/                # Shared configurations
│   └── typescript/
│       └── base.json       # Minimal shared settings
├── .husky/                 # Git hooks initialized
│   └── pre-commit          # Working lint-staged hook
└── package.json           # Root package.json
```

## Component Design

### Component 1: Husky Git Hooks System

**Purpose**: Enable pre-commit validation with ESLint and Prettier

**Design**:

```bash
# .husky/pre-commit
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

cd backend && pnpm exec lint-staged
```

**Key Features**:

- Execute in backend directory context
- Use pnpm exec for correct binary resolution
- Fail fast on linting/formatting errors
- Clear error messages for developers

**Integration Points**:

- Git commit process
- lint-staged configuration in backend/package.json
- ESLint and Prettier tools

### Component 2: TypeScript Configuration System

**Purpose**: Enable successful compilation while maintaining monorepo benefits

**Base Configuration** (`configs/typescript/base.json`):

```json
{
  "compilerOptions": {
    // Shared settings only - no conflicts
    "strict": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true,
    "sourceMap": true,
    "composite": true,
    "incremental": true,
    "resolveJsonModule": true
  }
}
```

**Backend Configuration** (`backend/tsconfig.json`):

```json
{
  "extends": "../configs/typescript/base.json",
  "compilerOptions": {
    // NestJS-specific overrides
    "module": "CommonJS",
    "moduleResolution": "node",
    "target": "ES2022",
    "outDir": "./dist",
    "rootDir": "./src",
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "allowSyntheticDefaultImports": true,
    "esModuleInterop": true
  }
}
```

**Key Features**:

- Minimal base configuration to avoid conflicts
- Complete NestJS compatibility in backend override
- Proper output directory configuration
- Decorator and metadata support

### Component 3: Build Process Validation

**Purpose**: Ensure reliable, reproducible builds

**Build Validation Flow**:

1. **Pre-build**: Clean previous output
2. **Compilation**: TypeScript → JavaScript with proper module format
3. **Validation**: Verify output structure and entry points
4. **Post-build**: Confirm startability

**Error Handling**:

- Clear error messages for TypeScript compilation issues
- Validation of required output files
- Path resolution diagnostics

## Technical Implementation Strategy

### Implementation Phase 1: Husky Setup

**Approach**: Initialize git hooks with proper execution context

**Technical Details**:

```bash
# Commands to execute
pnpm exec husky install                    # Initialize husky
pnpm exec husky add .husky/pre-commit \    # Create hook
  "cd backend && pnpm exec lint-staged"
chmod +x .husky/pre-commit                 # Ensure executable
```

**Risk Mitigation**:

- Test hook execution manually before relying on git integration
- Verify pnpm binary resolution in hook context
- Ensure proper working directory context

### Implementation Phase 2: TypeScript Configuration Fix

**Approach**: Minimize base config conflicts while preserving monorepo benefits

**Technical Strategy**:

1. **Analysis**: Identify conflicting settings between base and backend configs
2. **Refactoring**: Move project-specific settings out of base config
3. **Validation**: Test compilation in isolation and integration
4. **Optimization**: Ensure incremental compilation works correctly

**Configuration Hierarchy**:

```
base.json (minimal shared settings)
    ↓
backend/tsconfig.json (NestJS-specific overrides)
    ↓
NestJS CLI (build execution)
    ↓
dist/ output (production-ready)
```

### Implementation Phase 3: Build Process Optimization

**Approach**: Ensure reliable output generation and validation

**Build Pipeline**:

```bash
# Enhanced build process
nest build                    # NestJS compilation
ls -la dist/                 # Validate output
node dist/main.js --version  # Test executability
```

**Quality Gates**:

- TypeScript compilation success
- Output file structure validation
- Runtime module resolution test
- API endpoint availability test

## Integration Design

### Git Workflow Integration

**Developer Experience Flow**:

```
Edit Code → Stage Changes → Git Commit
     ↓           ↓            ↓
TypeScript → ESLint/     → Pre-commit
 Support    Prettier       Hook
     ↓           ↓            ↓
Real-time → Auto-fix → Block if issues
Feedback    Format    Detected
```

**Error Handling**:

- Clear messages when pre-commit hooks fail
- Actionable guidance for fixing linting errors
- Fast feedback loop (< 30 seconds)

### Build System Integration

**Development Workflow**:

```
Source Code → Build Process → Runtime
     ↓             ↓           ↓
TypeScript → NestJS CLI → Node.js
   (.ts)       (nest build)  (dist/)
     ↓             ↓           ↓
Validation → Output Gen → API Server
```

**Monitoring Points**:

- Compilation success/failure
- Output directory structure
- Application startup success
- API endpoint responsiveness

## Testing Strategy

### Unit Testing Approach

**Test Categories**:

1. **Configuration Tests**:
   - TypeScript compilation validation
   - Config hierarchy verification
   - Output structure validation

2. **Integration Tests**:
   - End-to-end workflow testing
   - Pre-commit hook functionality
   - Build → start → test cycle

3. **Error Condition Tests**:
   - Invalid code commit blocking
   - Build failure handling
   - Missing dependency scenarios

### Test Implementation

**Automated Tests**:

```bash
# Configuration validation
pnpm exec tsc --noEmit              # Compilation check
pnpm run lint:check                 # Linting validation
pnpm run format:check               # Format validation

# Integration tests
./test-scripts/workflow-test.sh     # Complete workflow
./test-scripts/error-conditions.sh # Error handling
```

**Manual Testing Checklist**:

- [ ] Git commit with clean code succeeds
- [ ] Git commit with linting errors is blocked
- [ ] Build process creates complete dist/ folder
- [ ] Application starts successfully from dist/
- [ ] API endpoints respond correctly
- [ ] Error messages are clear and actionable

### Performance Testing

**Benchmarks**:

- Pre-commit hook execution: < 30 seconds
- Build process completion: < 2 minutes
- Application startup: < 10 seconds

**Monitoring**:

- Hook execution time measurement
- Build process profiling
- Memory usage during compilation

## Security Considerations

### Hook Execution Security

**Measures**:

- Validate hook file permissions
- Ensure hooks execute in correct directory context
- Prevent arbitrary code execution in hooks

### Build Process Security

**Measures**:

- Validate TypeScript compilation safety
- Ensure no sensitive data in build output
- Verify dependency integrity during builds

## Rollback Strategy

### Configuration Rollback

**Backup Files**:

```bash
# Backup critical files before changes
cp tsconfig.json tsconfig.json.backup
cp ../configs/typescript/base.json base.json.backup
```

**Rollback Process**:

1. Restore backed-up configurations
2. Remove .husky directory if needed
3. Reinstall dependencies: `pnpm install`
4. Verify basic functionality

### Validation After Rollback

**Tests**:

- Existing functionality works
- No regression in other monorepo parts
- Development workflow remains functional

This design provides a comprehensive approach to fixing the build and tooling issues while maintaining system integrity and minimizing risk to the existing codebase.
