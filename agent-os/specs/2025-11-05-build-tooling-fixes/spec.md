# Build and Tooling Bug Fix Specification

## Overview

This specification addresses critical build and tooling issues that are blocking the development workflow in the NestJS backend application. The issues span across pre-commit hooks, TypeScript compilation, application startup, and API testing capabilities.

## Technical Problem Analysis

### Current State Assessment

The project currently exhibits the following critical issues:

1. **Pre-commit Hook Failure**: Husky pre-commit hook fails with "sh: lint-staged: command not found"
2. **Inconsistent Build State**: While `dist/` folder exists with compiled files, the build process is not reliable
3. **TypeScript Declaration Issues**: Missing `.d.ts` files in build output indicate incomplete compilation
4. **Application Start Dependency**: Cannot reliably start the application due to build inconsistencies

### Root Cause Analysis

#### Pre-commit Hook Issues

- **Problem**: The `.husky/pre-commit` hook contains only `npx lint-staged` without proper shell context
- **Impact**: Git hooks cannot locate lint-staged executable in the project's node_modules
- **Environment Factor**: pnpm installation paths differ from npm, affecting executable resolution

#### Build Process Issues

- **Problem**: Missing `nest-cli.json` configuration file for NestJS CLI
- **Impact**: Build process falls back to defaults, causing incomplete compilation
- **TypeScript Conflicts**: Base config uses `"module": "ESNext"` while backend overrides to `"CommonJS"`, creating inconsistencies

#### Missing Type Declarations

- **Problem**: Build output lacks `.d.ts` declaration files despite `"declaration": true` in base config
- **Impact**: Type information not preserved for runtime, potential module resolution issues

## Solution Architecture

### 1. Pre-commit Hook Resolution

**Approach**: Implement robust pre-commit hook with proper executable resolution and error handling.

**Implementation Strategy**:

- Update `.husky/pre-commit` to use proper shell environment
- Ensure lint-staged can locate project dependencies
- Add fallback mechanisms for different package managers
- Include proper error reporting and exit codes

**Configuration Requirements**:

```bash
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

# Ensure proper PATH for pnpm/npm executables
export PATH="$PATH:./node_modules/.bin"

# Run lint-staged with explicit path resolution
npx --no-install lint-staged
```

### 2. NestJS Build Configuration

**Approach**: Create comprehensive `nest-cli.json` to control build behavior explicitly.

**Implementation Strategy**:

- Define explicit build configuration for NestJS CLI
- Configure asset handling and output structure
- Ensure TypeScript decorators and metadata preservation
- Set up proper source map generation

**Configuration Requirements**:

```json
{
	"collection": "@nestjs/schematics",
	"sourceRoot": "src",
	"compilerOptions": {
		"deleteOutDir": true,
		"assets": ["**/*.json", "**/*.md"],
		"watchAssets": true,
		"tsConfigPath": "tsconfig.json"
	},
	"generateOptions": {
		"spec": false
	}
}
```

### 3. TypeScript Configuration Optimization

**Approach**: Resolve conflicts between base config and backend-specific requirements while maintaining monorepo compatibility.

**Implementation Strategy**:

- Ensure backend `tsconfig.json` properly overrides base configuration
- Maintain compatibility with NestJS requirements (decorators, metadata)
- Configure proper output paths and module resolution
- Enable incremental compilation for performance

**Key Configuration Updates**:

- Verify `"emitDecoratorMetadata": true` and `"experimentalDecorators": true`
- Ensure `"declaration": true` is not overridden
- Configure proper `"outDir"` and `"rootDir"` paths
- Set `"composite": true` for project references

### 4. Package Manager Compatibility

**Approach**: Ensure build and tooling work consistently with pnpm while maintaining npm compatibility.

**Implementation Strategy**:

- Update script paths to work with pnpm's symlink structure
- Ensure executable resolution works in both environments
- Configure proper PATH variables for git hooks
- Test compatibility across different package managers

## Implementation Plan

### Phase 1: Pre-commit Hook Fix (Priority: Critical)

**Tasks**:

1. Update `.husky/pre-commit` with robust executable resolution
2. Test lint-staged functionality with pnpm
3. Verify ESLint and Prettier integration
4. Validate pre-commit blocking behavior

**Acceptance Criteria**:

- Pre-commit hook runs without "command not found" errors
- ESLint violations block commits with clear messages
- Prettier formatting applies automatically
- Hook completes within 30 seconds for typical changes

### Phase 2: Build Process Stabilization (Priority: High)

**Tasks**:

1. Create comprehensive `nest-cli.json` configuration
2. Verify TypeScript compilation produces complete output
3. Ensure all decorators and metadata are preserved
4. Validate dist/ folder structure and contents

**Acceptance Criteria**:

- `npm run build` completes without errors
- `dist/` folder contains all necessary files including `.d.ts`
- Build output is production-ready
- Compilation includes NestJS decorators and metadata

### Phase 3: Application Startup Verification (Priority: High)

**Tasks**:

1. Test application startup from build output
2. Verify all modules load correctly
3. Validate API endpoint accessibility
4. Ensure health checks respond properly

**Acceptance Criteria**:

- `npm run start` successfully launches application
- All API routes are accessible and functional
- Health check endpoints respond correctly
- No runtime errors related to missing files

### Phase 4: Development Workflow Integration (Priority: Medium)

**Tasks**:

1. Test complete development cycle
2. Validate API testing capabilities
3. Ensure cross-platform compatibility
4. Document troubleshooting procedures

**Acceptance Criteria**:

- Complete workflow: edit → commit → build → test works
- API endpoints testable with external tools
- Clear error messages for common issues
- Documentation updated with new procedures

## Success Metrics

### Quantitative Metrics

- Pre-commit hook success rate: 100%
- Build success rate: 100%
- Application startup success rate: 100%
- Pre-commit hook execution time: < 30 seconds
- Build time: < 2 minutes

### Qualitative Metrics

- Developer workflow efficiency improvement
- Reduced development environment setup issues
- Improved code quality through consistent pre-commit validation
- Enhanced development team confidence in build process

## Dependencies and Constraints

### External Dependencies

- Node.js 24.10.0
- pnpm 10.19.0
- Git 2.49.0
- Existing package versions (maintain compatibility)

### Technical Constraints

- Must maintain monorepo structure
- Must preserve existing TypeScript configuration hierarchy
- Must not break existing functionality
- Must work with current dependency versions

### Environmental Constraints

- Primary development environment: macOS
- Editor compatibility: VSCode
- Package manager: pnpm (with npm fallback)

This specification provides a comprehensive approach to resolving the critical build and tooling issues affecting the development workflow. Success in implementing this specification will restore developer productivity and establish a reliable foundation for continued development of the NestJS backend application.
