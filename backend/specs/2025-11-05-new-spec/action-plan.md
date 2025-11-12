# Action Plan - Build & Tooling Bug Fixes

## Priority Matrix

### Priority 1 (Critical - Blocking Development)

- [ ] Fix Husky pre-commit hook setup
- [ ] Resolve TypeScript build configuration issues
- [ ] Ensure `npm run build` generates `dist/` folder

### Priority 2 (High - Essential for Workflow)

- [ ] Validate `npm run start` works with built output
- [ ] Test API endpoints after successful build
- [ ] Verify lint-staged integration

### Priority 3 (Medium - Quality of Life)

- [ ] Optimize build performance
- [ ] Improve error messaging
- [ ] Update documentation

## Implementation Phases

### Phase 1: Emergency Fixes (Immediate)

**Goal**: Restore basic development workflow
**Timeline**: 1-2 hours

#### Task 1.1: Initialize Husky Git Hooks

```bash
# Navigate to project root
cd /Users/richard.boilley/Projects/project-follow-up

# Initialize husky (if not already done)
pnpm exec husky install

# Create pre-commit hook
pnpm exec husky add .husky/pre-commit "cd backend && pnpm exec lint-staged"
```

**Acceptance Criteria**:

- [ ] `.husky/pre-commit` file exists and is executable
- [ ] Pre-commit hook runs without "command not found" errors
- [ ] Hook correctly executes lint-staged in backend directory

#### Task 1.2: Fix TypeScript Build Configuration

**Investigation Steps**:

1. Test compilation directly: `cd backend && pnpm exec tsc --noEmit`
2. Check for TypeScript errors: `cd backend && pnpm exec tsc`
3. Verify NestJS build: `cd backend && pnpm run build`

**Potential Fixes**:

- Adjust base TypeScript config to remove conflicting settings
- Ensure backend tsconfig.json properly overrides base settings
- Verify NestJS-specific compiler options are correctly set

**Acceptance Criteria**:

- [ ] `pnpm run build` completes without errors
- [ ] `dist/` folder is created with all necessary files
- [ ] Built files contain proper JavaScript output

#### Task 1.3: Validate Application Startup

```bash
# After successful build
cd backend && pnpm run start
```

**Acceptance Criteria**:

- [ ] Application starts without errors
- [ ] Health check endpoint responds
- [ ] No missing module errors

### Phase 2: Validation and Testing (Short-term)

**Goal**: Ensure fixes work consistently
**Timeline**: 2-3 hours

#### Task 2.1: End-to-End Workflow Testing

**Test Sequence**:

1. Make a small code change
2. Stage files: `git add .`
3. Commit: `git commit -m "test: validate workflow"`
4. Build: `pnpm run build`
5. Start: `pnpm run start`
6. Test API: `curl http://localhost:3000/health`

#### Task 2.2: Error Condition Testing

**Test Scenarios**:

- Commit with linting errors (should be blocked)
- Commit with formatting issues (should auto-fix)
- Build with TypeScript errors (should fail clearly)

#### Task 2.3: Cross-Environment Validation

**Testing Matrix**:

- Different terminal environments (bash, zsh)
- Clean node_modules installation
- Different pnpm versions

### Phase 3: Optimization and Documentation (Medium-term)

**Goal**: Improve developer experience
**Timeline**: 1-2 hours

#### Task 3.1: Performance Optimization

- Optimize TypeScript compilation settings
- Configure incremental builds
- Improve pre-commit hook performance

#### Task 3.2: Documentation Updates

- Update development setup instructions
- Document troubleshooting steps
- Create quick reference for common commands

## Risk Mitigation

### Backup Strategy

Before making changes:

```bash
# Backup current configurations
cp tsconfig.json tsconfig.json.backup
cp package.json package.json.backup
cp ../configs/typescript/base.json ../configs/typescript/base.json.backup
```

### Rollback Plan

If issues occur:

1. Restore backed-up configurations
2. Remove `.husky` directory if needed
3. Run `pnpm install` to reset package manager state
4. Test basic functionality

### Testing Checkpoints

After each major change:

- [ ] Verify existing functionality still works
- [ ] Test in clean environment
- [ ] Confirm no regressions in other parts of monorepo

## Communication Plan

### Status Updates

- Document progress in CHANGELOG.md
- Update requirements.md with completion status
- Note any discovered issues or additional requirements

### Escalation Criteria

Escalate if:

- Fixes take longer than estimated
- Changes affect other parts of the monorepo
- New requirements are discovered that change scope significantly

## Success Validation

### Completion Criteria

All tasks must pass these tests:

#### Basic Workflow Test

```bash
# Complete development cycle
echo "// Test change" >> src/main.ts
git add .
git commit -m "test: workflow validation"
pnpm run build
pnpm run start &
sleep 5
curl http://localhost:3000/health
pkill -f "node dist/main"
git reset HEAD~1 --hard
```

#### Quality Gates Test

```bash
# Test quality enforcement
echo "const x = 1" >> src/main.ts  # Intentional linting error
git add .
git commit -m "test: should fail"  # Should be blocked
git checkout -- src/main.ts
```

### Performance Benchmarks

- Pre-commit hooks: < 30 seconds
- Build process: < 2 minutes
- Application startup: < 10 seconds

## Resource Requirements

### Tools Needed

- Terminal access
- Git
- pnpm
- Text editor
- curl (for API testing)

### Time Estimates

- Phase 1: 1-2 hours
- Phase 2: 2-3 hours
- Phase 3: 1-2 hours
- **Total**: 4-7 hours

### Dependencies

- Node.js 24.10.0
- pnpm 10.19.0
- Git 2.49.0
- Access to modify configuration files

This action plan provides a structured approach to fixing the critical build and tooling issues while minimizing risk and ensuring thorough validation of the solutions.
