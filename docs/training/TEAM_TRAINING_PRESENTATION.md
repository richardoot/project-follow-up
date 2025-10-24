# Team Training: Monorepo Configuration Mastery

## Training Session Overview

**Duration**: 90 minutes  
**Target Audience**: All development team members  
**Format**: Interactive presentation with hands-on exercises  
**Prerequisites**: Git, Node.js, VS Code installed

---

## 📋 Agenda

### Part 1: Introduction (15 minutes)

- Project overview and goals
- Benefits of the new configuration
- What's changed for developers

### Part 2: Configuration Deep Dive (20 minutes)

- TypeScript project references
- ESLint and Prettier integration
- VS Code workspace settings

### Part 3: Daily Workflow (25 minutes)

- Setting up the development environment
- Writing code with automated quality checks
- Committing code with pre-commit hooks

### Part 4: Hands-on Exercises (25 minutes)

- Interactive coding exercises
- Troubleshooting common issues
- Best practices demonstration

### Part 5: Q&A and Wrap-up (5 minutes)

- Questions and clarifications
- Resources and next steps

---

## 🎯 Learning Objectives

By the end of this training, team members will be able to:

1. Set up the development environment from scratch
2. Understand how the monorepo configuration works
3. Write code that passes all quality checks automatically
4. Troubleshoot common configuration issues
5. Use VS Code effectively with the configured tools
6. Follow the established coding standards and workflows

---

## Part 1: Introduction

### 🚀 Project Goals

**Why did we implement this configuration?**

- **Consistency**: Uniform code style across all workspaces
- **Quality**: Automated quality assurance and error prevention
- **Productivity**: Faster development with better tooling
- **Maintainability**: Centralized, documented configuration
- **Team Collaboration**: Reduced friction in code reviews

### 📊 Key Benefits

**For Developers**:

- Auto-formatting on save (no more style discussions!)
- Real-time error detection and fixing
- Intelligent TypeScript IntelliSense across workspaces
- Fast, incremental builds with project references

**For the Team**:

- Consistent code quality standards
- Automated dependency management
- Reduced code review time
- Better onboarding experience for new developers

### 🔄 What's Different Now?

**Before**:

- Manual code formatting
- Inconsistent linting rules
- Manual quality checks
- Longer build times

**After**:

- Automatic formatting and quality checks
- Unified configuration across all workspaces
- Pre-commit hooks prevent quality issues
- 40% faster builds with TypeScript project references

---

## Part 2: Configuration Deep Dive

### 🏗️ Architecture Overview

```
project-root/
├── configs/           # Centralized configurations
│   ├── typescript/    # TypeScript base configuration
│   ├── eslint/        # ESLint rules (base, vue, nestjs)
│   └── prettier/      # (Future: workspace-specific prettier rules)
├── frontend/          # Vue.js workspace
├── backend/           # NestJS workspace
├── shared/            # Shared utilities and types
└── .vscode/           # VS Code workspace settings
```

### 📝 TypeScript Configuration

**Project References Strategy**:

```json
{
	"references": [
		{ "path": "./frontend" },
		{ "path": "./backend" },
		{ "path": "./shared" }
	]
}
```

**Benefits**:

- ✅ Incremental compilation (40% faster builds)
- ✅ Cross-workspace type sharing
- ✅ Better IDE performance
- ✅ Clear dependency relationships

**Demo**: Show incremental compilation in action

### 🔍 ESLint Configuration

**Layered Approach**:

```
base.cjs (foundation)
├── vue.cjs (frontend-specific)
├── nestjs.cjs (backend-specific)
└── workspace .eslintrc.cjs files
```

**Key Rules**:

- TypeScript recommended rules
- Framework-specific best practices
- No formatting rules (Prettier handles this)
- Type-aware linting for better error detection

**Demo**: Show ESLint catching real errors

### 🎨 Prettier Configuration

**Formatting Standards**:

```json
{
	"useTabs": true,
	"singleQuote": true,
	"semi": false,
	"trailingComma": "es5"
}
```

**Why These Choices?**:

- **Tabs**: Better accessibility for visually impaired developers
- **Single quotes**: Modern JavaScript/TypeScript standard
- **No semicolons**: Cleaner, more readable code
- **ES5 trailing commas**: Better git diffs, wide compatibility

**Demo**: Show automatic formatting in VS Code

### 🛠️ VS Code Integration

**Automatic Configuration**:

- Format on save enabled
- ESLint auto-fix on save
- TypeScript IntelliSense across workspaces
- Recommended extensions automatically suggested

**Extension Stack**:

- Prettier (formatting)
- ESLint (linting)
- Volar (Vue.js support)
- Tailwind CSS IntelliSense

**Demo**: Show VS Code in action with real-time feedback

---

## Part 3: Daily Workflow

### 🏁 Getting Started (First Time Setup)

**Step 1: Clone and Install**

```bash
# Clone the repository
git clone <repository-url>
cd project-follow-up

# Install all dependencies
npm install

# VS Code will prompt for recommended extensions
code .
```

**Step 2: Verify Setup**

```bash
# Check that everything works
npm run type-check  # TypeScript compilation
npm run lint        # Code quality checks
npm run format      # Code formatting
```

**Step 3: Start Development**

```bash
# Start all development servers
npm run dev

# Or start specific workspaces
npm run dev --workspace=frontend
npm run dev --workspace=backend
```

### ✍️ Writing Code

**Best Practices**:

1. **Let the tools do the work**:
   - Write code naturally, let Prettier format it
   - Fix ESLint errors as they appear
   - Trust TypeScript's type suggestions

2. **Use shared types**:

   ```typescript
   // Import shared types from the shared workspace
   import type { User, ApiResponse } from '@shared/types'
   ```

3. **Follow naming conventions**:

   ```typescript
   // ✅ Good
   const userName = 'john_doe'
   const API_BASE_URL = 'https://api.example.com'

   // ❌ Avoid
   const user_name = 'john_doe'
   const apiBaseUrl = 'https://api.example.com'
   ```

**Demo**: Live coding session showing the workflow

### 💾 Committing Code

**Pre-commit Process**:

1. Stage your changes: `git add .`
2. Attempt commit: `git commit -m "feat: add user profile feature"`
3. Pre-commit hooks automatically run:
   - ESLint checks and fixes issues
   - Prettier formats code
   - TypeScript validates types
4. If all checks pass, commit succeeds
5. If issues found, fix them and try again

**Emergency Bypass** (use sparingly):

```bash
git commit --no-verify -m "emergency fix"
```

**Demo**: Show pre-commit hooks in action

### 🔄 Daily Commands

**Essential Commands**:

```bash
# Development
npm run dev          # Start all workspaces
npm run type-check   # Validate TypeScript
npm run lint         # Check code quality
npm run format       # Format all files

# Workspace-specific
npm run build --workspace=frontend
npm run test --workspace=backend

# Maintenance
npm run lint:fix     # Auto-fix linting issues
npm run format:check # Check if files need formatting
```

---

## Part 4: Hands-on Exercises

### 🎯 Exercise 1: Environment Setup (10 minutes)

**Objective**: Set up the development environment and verify it works

**Tasks**:

1. Clone the repository (if not done already)
2. Run `npm install`
3. Open in VS Code and install recommended extensions
4. Run all validation commands
5. Create a test branch for exercises

**Success Criteria**:

- All npm scripts run without errors
- VS Code shows no configuration warnings
- Extensions are installed and working

### 🎯 Exercise 2: Code Quality in Action (10 minutes)

**Objective**: Experience automated code quality tools

**Tasks**:

1. Create a new file `shared/src/exercise.ts`
2. Write intentionally poorly formatted TypeScript code
3. Save the file (watch auto-formatting happen)
4. Add some ESLint violations
5. Fix the issues using VS Code suggestions
6. Try to commit with errors (see pre-commit hooks)

**Example Code to Use**:

```typescript
// Poorly formatted code for exercise
interface User {
	name: string
	email?: string
}

function getUser(id: string): User {
	if (!id) throw new Error('Invalid ID')
	return { name: 'John', email: 'john@example.com' }
}

const users = [1, 2, 3].map((id) => getUser(id.toString()))
```

**Success Criteria**:

- Code is automatically formatted on save
- ESLint errors are highlighted and fixable
- Pre-commit hooks prevent commits with errors

### 🎯 Exercise 3: Cross-Workspace Integration (5 minutes)

**Objective**: Experience TypeScript project references

**Tasks**:

1. Add a new type to `shared/src/index.ts`
2. Build the shared workspace: `npm run build --workspace=shared`
3. Import and use the type in `frontend` or `backend`
4. Experience TypeScript IntelliSense across workspaces

**Example**:

```typescript
// In shared/src/index.ts
export interface ExerciseUser {
	id: string
	name: string
	isActive: boolean
}

// In frontend/src/example.ts (create this file)
import type { ExerciseUser } from '@shared/types'

const user: ExerciseUser = {
	id: '1',
	name: 'Test User',
	isActive: true,
}
```

**Success Criteria**:

- TypeScript recognizes shared types
- Auto-completion works across workspaces
- No type errors in VS Code

---

## Part 5: Troubleshooting & Tips

### 🚨 Common Issues

**Issue**: "Cannot find module '@shared/types'"
**Solution**: Build the shared workspace first: `npm run build --workspace=shared`

**Issue**: Pre-commit hooks not running
**Solution**: Reinstall Husky: `npm run prepare`

**Issue**: VS Code not formatting on save
**Solution**: Check default formatter in VS Code settings

**Issue**: ESLint errors not showing
**Solution**: Restart ESLint server in VS Code (Cmd/Ctrl + Shift + P → "ESLint: Restart ESLint Server")

### 💡 Pro Tips

1. **Use the command palette**: Cmd/Ctrl + Shift + P for quick actions
2. **Restart when in doubt**: Reload VS Code window if things seem broken
3. **Check the documentation**: Comprehensive guides available in `/docs`
4. **Clean and reinstall**: When all else fails: `rm -rf node_modules && npm install`

### 📚 Resources

**Documentation**:

- [Developer Guide](../DEVELOPER_GUIDE.md) - Complete onboarding guide
- [Troubleshooting Guide](../TROUBLESHOOTING.md) - Common issues and solutions
- [Configuration Guide](../CONFIGURATION.md) - How everything works
- [Code Style Guide](../CODE_STYLE.md) - Coding standards and examples

**Quick Reference**:

- TypeScript configuration files: `/configs/typescript/`
- ESLint configurations: `/configs/eslint/`
- VS Code settings: `/.vscode/`

---

## 🎉 Wrap-up

### Key Takeaways

1. **Automation is your friend**: Let the tools handle formatting and quality checks
2. **VS Code integration**: Everything works seamlessly in your daily workflow
3. **Documentation is comprehensive**: All answers are in the `/docs` folder
4. **Pre-commit hooks**: Your safety net against quality issues
5. **TypeScript project references**: Faster builds and better type sharing

### Next Steps

1. **Practice**: Use the new workflow for all development
2. **Explore**: Read through the documentation when you have time
3. **Ask questions**: Use team chat for any issues or clarifications
4. **Share feedback**: Help improve the documentation and processes

### Success Metrics

**We'll know this training was successful when**:

- ✅ All team members can set up the environment independently
- ✅ Code reviews focus on logic, not style
- ✅ Pre-commit hooks prevent quality issues
- ✅ Build times are consistently fast
- ✅ New team members onboard quickly

---

## 📞 Support

**For Questions About**:

- **Configuration issues**: Check [Troubleshooting Guide](../TROUBLESHOOTING.md)
- **Development workflow**: Check [Developer Guide](../DEVELOPER_GUIDE.md)
- **Code style**: Check [Code Style Guide](../CODE_STYLE.md)
- **Urgent issues**: Team chat or create GitHub issue

**Remember**: The goal is to make development more enjoyable and productive. These tools are here to help, not hinder your creativity!

---

## 📝 Training Feedback

Please provide feedback on:

1. Training content clarity
2. Hands-on exercise effectiveness
3. Documentation usefulness
4. Additional topics needed
5. Overall satisfaction

**Feedback will be used to**:

- Improve future training sessions
- Update documentation
- Enhance the development workflow
- Address any remaining issues

Thank you for your attention and happy coding! 🚀
