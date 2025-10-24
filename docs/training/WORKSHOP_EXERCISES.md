# Hands-on Workshop Exercises

## Workshop Overview

This document contains practical exercises designed to help team members master the monorepo configuration through hands-on experience. Each exercise builds upon the previous one, creating a comprehensive learning journey.

## Prerequisites

- ✅ Repository cloned locally
- ✅ `npm install` completed successfully
- ✅ VS Code installed with recommended extensions
- ✅ Basic familiarity with TypeScript, Git, and command line

## Exercise Structure

Each exercise includes:

- **Objective**: What you'll learn
- **Time Estimate**: Expected completion time
- **Instructions**: Step-by-step guide
- **Expected Results**: What should happen
- **Troubleshooting**: Common issues and solutions
- **Success Criteria**: How to know you succeeded

---

## 🏁 Exercise 1: Environment Validation

**Objective**: Verify that your development environment is properly configured  
**Time Estimate**: 10 minutes  
**Difficulty**: Beginner

### Instructions

1. **Open the project in VS Code**:

   ```bash
   code /path/to/project-follow-up
   ```

2. **Check VS Code extensions**:
   - Look for extension recommendations popup
   - Install all recommended extensions if prompted
   - Verify these extensions are installed:
     - Prettier - Code formatter
     - ESLint
     - Vue Language Features (Volar)
     - Tailwind CSS IntelliSense

3. **Run validation commands**:

   ```bash
   # Check TypeScript compilation
   npm run type-check

   # Check ESLint configuration
   npm run lint

   # Check Prettier formatting
   npm run format:check

   # Check all tests
   npm run test
   ```

4. **Verify VS Code settings**:
   - Open VS Code settings (Cmd/Ctrl + ,)
   - Search for "format on save" - should be enabled
   - Search for "eslint" - should show working directories configured

### Expected Results

- ✅ All npm commands complete without errors
- ✅ VS Code shows no configuration warnings
- ✅ Extensions are installed and active
- ✅ No TypeScript, ESLint, or Prettier errors

### Troubleshooting

**Issue**: Extensions not installing automatically  
**Solution**: Manually install from the Extensions panel (Cmd/Ctrl + Shift + X)

**Issue**: npm commands failing  
**Solution**: Delete `node_modules` and run `npm install` again

**Issue**: VS Code not recognizing workspace  
**Solution**: Reload VS Code window (Cmd/Ctrl + R)

### Success Criteria

- [ ] All validation commands pass
- [ ] VS Code shows proper syntax highlighting
- [ ] No error indicators in the bottom status bar
- [ ] Extensions panel shows all recommended extensions installed

---

## ✍️ Exercise 2: Code Formatting and Linting

**Objective**: Experience automatic code formatting and linting in action  
**Time Estimate**: 15 minutes  
**Difficulty**: Beginner

### Instructions

1. **Create a test file**:

   ```bash
   # Create a new TypeScript file for testing
   touch shared/src/exercise-formatting.ts
   ```

2. **Add poorly formatted code**:
   Open `shared/src/exercise-formatting.ts` and paste this intentionally messy code:

   ```typescript
   // Poorly formatted code - don't worry, it will be fixed!
   interface User {
   	id: number
   	name: string
   	email?: string
   	isActive: boolean
   }

   const users: User[] = [
   	{ id: 1, name: 'John Doe', email: 'john@example.com', isActive: true },
   	{ id: 2, name: 'Jane Smith', isActive: false },
   ]

   function getUserById(id: number): User | undefined {
   	return users.find((user) => user.id === id)
   }

   function createUser(name: string, email?: string): User {
   	const id = Math.max(...users.map((u) => u.id)) + 1
   	const newUser = { id, name, email, isActive: true }
   	users.push(newUser)
   	return newUser
   }

   // This will have ESLint errors
   var unusedVariable = 'This will be flagged'
   console.log('Debug message') // ESLint might flag this
   ```

3. **Watch automatic formatting**:
   - Save the file (Cmd/Ctrl + S)
   - Watch Prettier automatically format the code
   - Notice how indentation, spacing, and quotes are fixed

4. **Experience ESLint feedback**:
   - Look for red squiggly lines under code issues
   - Hover over issues to see ESLint error messages
   - Use VS Code quick fixes (Cmd/Ctrl + .) to fix issues
   - Try the "Fix all auto-fixable problems" option

5. **Manual formatting commands**:

   ```bash
   # Format just this file
   npx prettier --write shared/src/exercise-formatting.ts

   # Check ESLint for this file
   npx eslint shared/src/exercise-formatting.ts

   # Fix ESLint issues automatically
   npx eslint shared/src/exercise-formatting.ts --fix
   ```

### Expected Results

After saving, your code should look like this:

```typescript
// Properly formatted code
interface User {
	id: number
	name: string
	email?: string
	isActive: boolean
}

const users: User[] = [
	{ id: 1, name: 'John Doe', email: 'john@example.com', isActive: true },
	{ id: 2, name: 'Jane Smith', isActive: false },
]

function getUserById(id: number): User | undefined {
	return users.find((user) => user.id === id)
}

function createUser(name: string, email?: string): User {
	const id = Math.max(...users.map((u) => u.id)) + 1
	const newUser = { id, name, email, isActive: true }
	users.push(newUser)
	return newUser
}
```

### Troubleshooting

**Issue**: Formatting not happening on save  
**Solution**: Check VS Code settings for "editor.formatOnSave": true

**Issue**: ESLint errors not showing  
**Solution**: Restart ESLint server (Cmd/Ctrl + Shift + P → "ESLint: Restart ESLint Server")

**Issue**: Different formatting than expected  
**Solution**: Check that Prettier is set as default formatter

### Success Criteria

- [ ] Code automatically formats on save
- [ ] ESLint issues are highlighted in red
- [ ] Quick fixes are available for ESLint issues
- [ ] Final code follows project style guidelines

---

## 🔗 Exercise 3: TypeScript Project References

**Objective**: Understand cross-workspace type sharing and compilation  
**Time Estimate**: 15 minutes  
**Difficulty**: Intermediate

### Instructions

1. **Add a new type to shared workspace**:
   Open `shared/src/index.ts` and add:

   ```typescript
   export interface WorkshopUser {
   	id: string
   	username: string
   	email: string
   	profile: {
   		firstName: string
   		lastName: string
   		avatar?: string
   	}
   	permissions: string[]
   	createdAt: Date
   	lastActive: Date
   }

   export interface WorkshopPost {
   	id: string
   	title: string
   	content: string
   	author: WorkshopUser
   	tags: string[]
   	publishedAt?: Date
   	isPublished: boolean
   }

   export type WorkshopUserRole = 'admin' | 'moderator' | 'user' | 'guest'

   export interface WorkshopApiResponse<T> {
   	success: boolean
   	data?: T
   	error?: string
   	message?: string
   }
   ```

2. **Build the shared workspace**:

   ```bash
   npm run build --workspace=shared
   ```

3. **Use shared types in frontend**:
   Create `frontend/src/workshop-example.ts`:

   ```typescript
   import type {
   	WorkshopUser,
   	WorkshopPost,
   	WorkshopUserRole,
   	WorkshopApiResponse,
   } from '@shared/types'

   // This demonstrates TypeScript IntelliSense across workspaces
   const currentUser: WorkshopUser = {
   	id: 'user-123',
   	username: 'johndoe',
   	email: 'john@example.com',
   	profile: {
   		firstName: 'John',
   		lastName: 'Doe',
   		avatar: 'https://example.com/avatar.jpg',
   	},
   	permissions: ['read', 'write'],
   	createdAt: new Date('2024-01-01'),
   	lastActive: new Date(),
   }

   // Function with type checking
   function createPost(
   	title: string,
   	content: string,
   	author: WorkshopUser
   ): WorkshopPost {
   	return {
   		id: `post-${Date.now()}`,
   		title,
   		content,
   		author,
   		tags: [],
   		isPublished: false,
   	}
   }

   // API response typing
   async function fetchUser(
   	id: string
   ): Promise<WorkshopApiResponse<WorkshopUser>> {
   	// Simulated API call
   	return {
   		success: true,
   		data: currentUser,
   		message: 'User fetched successfully',
   	}
   }

   // Role-based function
   function hasPermission(user: WorkshopUser, permission: string): boolean {
   	return user.permissions.includes(permission)
   }

   // Test the functions
   const newPost = createPost('My First Post', 'Hello, world!', currentUser)
   console.log('Created post:', newPost)
   ```

4. **Use shared types in backend**:
   Create `backend/src/workshop-example.ts`:

   ```typescript
   import type {
   	WorkshopUser,
   	WorkshopPost,
   	WorkshopApiResponse,
   } from '@shared/types'

   // Backend service using shared types
   class WorkshopUserService {
   	private users: WorkshopUser[] = []

   	async createUser(
   		userData: Partial<WorkshopUser>
   	): Promise<WorkshopApiResponse<WorkshopUser>> {
   		try {
   			const user: WorkshopUser = {
   				id: `user-${Date.now()}`,
   				username: userData.username || '',
   				email: userData.email || '',
   				profile: {
   					firstName: userData.profile?.firstName || '',
   					lastName: userData.profile?.lastName || '',
   				},
   				permissions: userData.permissions || ['read'],
   				createdAt: new Date(),
   				lastActive: new Date(),
   			}

   			this.users.push(user)

   			return {
   				success: true,
   				data: user,
   				message: 'User created successfully',
   			}
   		} catch (error) {
   			return {
   				success: false,
   				error: 'Failed to create user',
   			}
   		}
   	}

   	async getUserById(id: string): Promise<WorkshopApiResponse<WorkshopUser>> {
   		const user = this.users.find((u) => u.id === id)

   		if (user) {
   			return {
   				success: true,
   				data: user,
   			}
   		}

   		return {
   			success: false,
   			error: 'User not found',
   		}
   	}
   }

   // Export for potential use
   export { WorkshopUserService }
   ```

5. **Test TypeScript compilation**:

   ```bash
   # Compile all projects with references
   npm run type-check

   # Build specific workspaces
   npm run build --workspace=frontend
   npm run build --workspace=backend
   ```

6. **Experience IntelliSense**:
   - Try typing `currentUser.` in VS Code
   - Notice autocomplete suggestions
   - Try typing `WorkshopUser` and see interface details
   - Test Go to Definition (Cmd/Ctrl + Click) on shared types

### Expected Results

- ✅ TypeScript compilation succeeds across all workspaces
- ✅ VS Code provides IntelliSense for shared types
- ✅ Go to Definition works for shared types
- ✅ Type checking catches errors in real-time
- ✅ Import statements resolve correctly

### Troubleshooting

**Issue**: Cannot find module '@shared/types'  
**Solution**: Build shared workspace first: `npm run build --workspace=shared`

**Issue**: TypeScript errors about missing types  
**Solution**: Check that shared/src/index.ts exports all types

**Issue**: IntelliSense not working  
**Solution**: Restart TypeScript server (Cmd/Ctrl + Shift + P → "TypeScript: Restart TS Server")

### Success Criteria

- [ ] Shared types are accessible from both frontend and backend
- [ ] TypeScript IntelliSense works across workspaces
- [ ] Type checking prevents errors
- [ ] Go to Definition navigates to shared types
- [ ] All workspaces compile successfully

---

## 🔒 Exercise 4: Pre-commit Hooks and Quality Gates

**Objective**: Experience the safety net of pre-commit hooks  
**Time Estimate**: 10 minutes  
**Difficulty**: Intermediate

### Instructions

1. **Create a branch for testing**:

   ```bash
   git checkout -b workshop/pre-commit-testing
   ```

2. **Create a file with intentional issues**:
   Create `shared/src/exercise-quality.ts`:

   ```typescript
   // This file has intentional code quality issues

   interface User {
   	name: string
   	email: string
   }

   // ESLint will catch these issues:
   var globalVariable = 'bad practice' // Should use const/let
   function badFunction(param: any): any {
   	// Should avoid 'any' type
   	console.log('Debug message') // Console.log in production code
   	if (param == null) return null // Should use ===
   	return param
   }

   // TypeScript will catch this:
   const user: User = {
   	name: 'John',
   	// Missing email property
   }

   // Unused variables (ESLint will catch):
   const unusedVar = 'never used'
   let anotherUnused = 123

   // Poor formatting (Prettier will fix):
   const data = [1, 2, 3, 4, 5].map((item) => {
   	return item * 2
   })
   ```

3. **Stage the problematic file**:

   ```bash
   git add shared/src/exercise-quality.ts
   ```

4. **Attempt to commit**:

   ```bash
   git commit -m "test: add file with quality issues"
   ```

5. **Observe pre-commit hooks**:
   - Watch the pre-commit hook run
   - See ESLint and Prettier in action
   - Notice if the commit is blocked or succeeds

6. **Fix the issues**:
   Open the file in VS Code and fix the issues:
   - Change `var` to `const`
   - Replace `any` types with specific types
   - Remove console.log statements
   - Fix TypeScript errors
   - Remove unused variables

7. **Try committing again**:

   ```bash
   git add shared/src/exercise-quality.ts
   git commit -m "test: add properly formatted file"
   ```

8. **Test emergency bypass** (for learning only):
   ```bash
   # This bypasses pre-commit hooks (use only in emergencies!)
   git commit --no-verify -m "emergency commit"
   ```

### Expected Results

**First commit attempt**: Should fail with error messages like:

```
husky - pre-commit hook exited with code 1
Error: ESLint found 5 problems
Error: TypeScript compilation failed
```

**After fixes**: Commit should succeed with messages showing:

```
✅ ESLint: no issues found
✅ Prettier: all files formatted
✅ TypeScript: compilation successful
[workshop/pre-commit-testing abc1234] test: add properly formatted file
```

### Troubleshooting

**Issue**: Pre-commit hooks not running  
**Solution**: Reinstall Husky: `npm run prepare`

**Issue**: Hooks running but not catching issues  
**Solution**: Check .husky/pre-commit file exists and is executable

**Issue**: Cannot fix TypeScript errors  
**Solution**: Review TypeScript error messages carefully and fix type issues

### Success Criteria

- [ ] Pre-commit hooks prevent commits with quality issues
- [ ] Fixed code passes all quality checks
- [ ] Commit succeeds after fixing all issues
- [ ] Understanding of when to use --no-verify

---

## 🚀 Exercise 5: Complete Development Workflow

**Objective**: Practice the full development workflow from start to finish  
**Time Estimate**: 20 minutes  
**Difficulty**: Advanced

### Instructions

1. **Create a feature branch**:

   ```bash
   git checkout main
   git pull origin main
   git checkout -b workshop/complete-workflow
   ```

2. **Plan a small feature**:
   You'll implement a simple "Blog Post" feature that demonstrates:
   - Shared type definitions
   - Frontend component
   - Backend service
   - Cross-workspace integration

3. **Step 1: Define shared types**:
   Add to `shared/src/index.ts`:

   ```typescript
   export interface BlogPost {
   	id: string
   	title: string
   	content: string
   	excerpt: string
   	author: {
   		id: string
   		name: string
   		email: string
   	}
   	tags: string[]
   	status: 'draft' | 'published' | 'archived'
   	createdAt: Date
   	updatedAt: Date
   	publishedAt?: Date
   }

   export interface CreateBlogPostRequest {
   	title: string
   	content: string
   	tags: string[]
   	status?: BlogPost['status']
   }

   export interface BlogPostFilter {
   	status?: BlogPost['status']
   	tags?: string[]
   	authorId?: string
   	search?: string
   }
   ```

4. **Step 2: Implement backend service**:
   Create `backend/src/blog-service.ts`:

   ```typescript
   import type {
   	BlogPost,
   	CreateBlogPostRequest,
   	BlogPostFilter,
   	WorkshopApiResponse,
   } from '@shared/types'

   export class BlogService {
   	private posts: BlogPost[] = []
   	private nextId = 1

   	async createPost(
   		request: CreateBlogPostRequest,
   		authorId: string
   	): Promise<WorkshopApiResponse<BlogPost>> {
   		try {
   			const post: BlogPost = {
   				id: `post-${this.nextId++}`,
   				title: request.title,
   				content: request.content,
   				excerpt: request.content.substring(0, 200) + '...',
   				author: {
   					id: authorId,
   					name: 'Workshop User',
   					email: 'user@example.com',
   				},
   				tags: request.tags,
   				status: request.status || 'draft',
   				createdAt: new Date(),
   				updatedAt: new Date(),
   				publishedAt: request.status === 'published' ? new Date() : undefined,
   			}

   			this.posts.push(post)

   			return {
   				success: true,
   				data: post,
   				message: 'Blog post created successfully',
   			}
   		} catch (error) {
   			return {
   				success: false,
   				error: 'Failed to create blog post',
   			}
   		}
   	}

   	async getPosts(
   		filter?: BlogPostFilter
   	): Promise<WorkshopApiResponse<BlogPost[]>> {
   		let filteredPosts = [...this.posts]

   		if (filter?.status) {
   			filteredPosts = filteredPosts.filter(
   				(post) => post.status === filter.status
   			)
   		}

   		if (filter?.tags && filter.tags.length > 0) {
   			filteredPosts = filteredPosts.filter((post) =>
   				filter.tags!.some((tag) => post.tags.includes(tag))
   			)
   		}

   		if (filter?.search) {
   			const searchLower = filter.search.toLowerCase()
   			filteredPosts = filteredPosts.filter(
   				(post) =>
   					post.title.toLowerCase().includes(searchLower) ||
   					post.content.toLowerCase().includes(searchLower)
   			)
   		}

   		return {
   			success: true,
   			data: filteredPosts,
   		}
   	}

   	async getPostById(id: string): Promise<WorkshopApiResponse<BlogPost>> {
   		const post = this.posts.find((p) => p.id === id)

   		if (post) {
   			return {
   				success: true,
   				data: post,
   			}
   		}

   		return {
   			success: false,
   			error: 'Blog post not found',
   		}
   	}
   }
   ```

5. **Step 3: Implement frontend component**:
   Create `frontend/src/blog-component.ts`:

   ```typescript
   import type {
   	BlogPost,
   	CreateBlogPostRequest,
   	BlogPostFilter,
   } from '@shared/types'

   // Simulated API client for the frontend
   class BlogApiClient {
   	private baseUrl = '/api/blog'

   	async createPost(request: CreateBlogPostRequest): Promise<BlogPost> {
   		// In a real app, this would make an HTTP request
   		console.log('Creating blog post:', request)

   		// Simulated response
   		return {
   			id: `post-${Date.now()}`,
   			title: request.title,
   			content: request.content,
   			excerpt: request.content.substring(0, 200) + '...',
   			author: {
   				id: 'current-user',
   				name: 'Workshop User',
   				email: 'user@example.com',
   			},
   			tags: request.tags,
   			status: request.status || 'draft',
   			createdAt: new Date(),
   			updatedAt: new Date(),
   			publishedAt: request.status === 'published' ? new Date() : undefined,
   		}
   	}

   	async getPosts(filter?: BlogPostFilter): Promise<BlogPost[]> {
   		console.log('Fetching blog posts with filter:', filter)

   		// Simulated response
   		return [
   			{
   				id: 'post-1',
   				title: 'My First Blog Post',
   				content: 'This is the content of my first blog post...',
   				excerpt: 'This is the content of my first blog post...',
   				author: {
   					id: 'user-1',
   					name: 'John Doe',
   					email: 'john@example.com',
   				},
   				tags: ['tutorial', 'beginner'],
   				status: 'published',
   				createdAt: new Date('2024-01-01'),
   				updatedAt: new Date('2024-01-01'),
   				publishedAt: new Date('2024-01-01'),
   			},
   		]
   	}
   }

   // Blog post component class
   export class BlogComponent {
   	private apiClient = new BlogApiClient()
   	private posts: BlogPost[] = []

   	async loadPosts(filter?: BlogPostFilter): Promise<void> {
   		try {
   			this.posts = await this.apiClient.getPosts(filter)
   			console.log(`Loaded ${this.posts.length} blog posts`)
   		} catch (error) {
   			console.error('Failed to load blog posts:', error)
   		}
   	}

   	async createPost(request: CreateBlogPostRequest): Promise<boolean> {
   		try {
   			const newPost = await this.apiClient.createPost(request)
   			this.posts.unshift(newPost)
   			console.log('Blog post created:', newPost.title)
   			return true
   		} catch (error) {
   			console.error('Failed to create blog post:', error)
   			return false
   		}
   	}

   	getPublishedPosts(): BlogPost[] {
   		return this.posts.filter((post) => post.status === 'published')
   	}

   	getPostsByTag(tag: string): BlogPost[] {
   		return this.posts.filter((post) => post.tags.includes(tag))
   	}

   	searchPosts(query: string): BlogPost[] {
   		const queryLower = query.toLowerCase()
   		return this.posts.filter(
   			(post) =>
   				post.title.toLowerCase().includes(queryLower) ||
   				post.content.toLowerCase().includes(queryLower) ||
   				post.tags.some((tag) => tag.toLowerCase().includes(queryLower))
   		)
   	}
   }
   ```

6. **Step 4: Build and validate**:

   ```bash
   # Build shared types first
   npm run build --workspace=shared

   # Check TypeScript compilation
   npm run type-check

   # Check code quality
   npm run lint

   # Format all code
   npm run format
   ```

7. **Step 5: Test the integration**:
   Create `shared/src/workshop-integration-test.ts`:

   ```typescript
   import type { BlogPost, CreateBlogPostRequest } from './index'

   // Integration test demonstrating type safety
   function testBlogPostIntegration(): void {
   	const createRequest: CreateBlogPostRequest = {
   		title: 'Integration Test Post',
   		content:
   			'This post demonstrates cross-workspace type sharing and integration.',
   		tags: ['integration', 'test', 'typescript'],
   		status: 'published',
   	}

   	// This would normally use actual services
   	console.log('Testing blog post creation with request:', createRequest)

   	const mockPost: BlogPost = {
   		id: 'test-post-1',
   		title: createRequest.title,
   		content: createRequest.content,
   		excerpt: createRequest.content.substring(0, 50) + '...',
   		author: {
   			id: 'test-user',
   			name: 'Test User',
   			email: 'test@example.com',
   		},
   		tags: createRequest.tags,
   		status: createRequest.status || 'draft',
   		createdAt: new Date(),
   		updatedAt: new Date(),
   		publishedAt: new Date(),
   	}

   	console.log('Mock blog post created:', mockPost)

   	// Type checking ensures this is safe
   	if (mockPost.status === 'published' && mockPost.publishedAt) {
   		console.log(
   			`Post "${mockPost.title}" was published on ${mockPost.publishedAt.toDateString()}`
   		)
   	}
   }

   // Run the test
   testBlogPostIntegration()
   ```

8. **Step 6: Commit the feature**:

   ```bash
   # Stage all changes
   git add .

   # Commit (pre-commit hooks will run)
   git commit -m "feat: implement blog post feature with cross-workspace types

   - Add blog post types to shared workspace
   - Implement backend blog service
   - Create frontend blog component
   - Add integration test demonstrating type safety"
   ```

9. **Step 7: Final validation**:

   ```bash
   # Run full validation suite
   npm run type-check
   npm run lint
   npm run format:check
   npm run test

   # Check git status
   git status
   ```

### Expected Results

- ✅ All TypeScript files compile without errors
- ✅ ESLint passes with zero violations
- ✅ Prettier formatting is consistent
- ✅ Pre-commit hooks allow the commit
- ✅ Cross-workspace type sharing works perfectly
- ✅ IntelliSense provides accurate suggestions
- ✅ Code follows all established patterns

### Troubleshooting

**Issue**: TypeScript errors about missing exports  
**Solution**: Check that all types are properly exported from shared/src/index.ts

**Issue**: Import errors in frontend/backend  
**Solution**: Rebuild shared workspace and check import paths

**Issue**: Pre-commit hooks failing  
**Solution**: Fix all ESLint and TypeScript errors before committing

### Success Criteria

- [ ] Feature implemented across all three workspaces
- [ ] TypeScript compilation succeeds
- [ ] All quality checks pass
- [ ] Commit succeeds with pre-commit hooks
- [ ] Code demonstrates proper cross-workspace integration
- [ ] IntelliSense works for all shared types

---

## 🎯 Challenge Exercise: Advanced Integration

**Objective**: Demonstrate mastery of the complete toolchain  
**Time Estimate**: 30 minutes  
**Difficulty**: Expert

### Your Mission

Implement a "User Authentication" feature that showcases advanced usage of the monorepo configuration. This exercise is self-directed - use your understanding from previous exercises to implement:

1. **Shared Types**: Create comprehensive auth-related types
2. **Backend Service**: Implement authentication logic
3. **Frontend Integration**: Create auth components
4. **Error Handling**: Demonstrate proper error types and handling
5. **Documentation**: Add JSDoc comments for public APIs

### Requirements

- Use TypeScript strict mode features (discriminated unions, branded types, etc.)
- Follow all ESLint rules without any disabled rules
- Maintain consistent Prettier formatting
- Pass all pre-commit hooks
- Include comprehensive JSDoc documentation
- Demonstrate cross-workspace integration

### Bonus Points

- Use advanced TypeScript features (generics, conditional types)
- Implement proper error handling patterns
- Add meaningful console output for testing
- Create utility functions that other developers could reuse

### Success Criteria

- [ ] Code compiles without any TypeScript errors
- [ ] Zero ESLint violations
- [ ] Consistent formatting throughout
- [ ] Pre-commit hooks pass
- [ ] Comprehensive JSDoc documentation
- [ ] Advanced TypeScript features used appropriately
- [ ] Cross-workspace integration working

---

## 📚 Additional Practice Ideas

Once you've completed all exercises, try these additional challenges:

### Quick Practice Exercises (5-10 minutes each)

1. **Linting Practice**:
   - Add various ESLint rule violations to a file
   - Practice fixing them using VS Code quick fixes

2. **Formatting Practice**:
   - Write code with inconsistent formatting
   - Practice using manual formatting commands

3. **TypeScript Practice**:
   - Create complex types with generics
   - Practice using utility types (Pick, Omit, etc.)

4. **Git Hooks Practice**:
   - Intentionally create commits that should fail
   - Practice using bypass when appropriate

### Extended Projects (30+ minutes)

1. **API Integration**: Create a complete API client with proper typing
2. **Component Library**: Build reusable components with shared types
3. **Data Validation**: Implement runtime type validation
4. **Testing Setup**: Add unit tests with proper TypeScript integration

---

## 🏆 Workshop Completion

### Completion Checklist

After completing all exercises, verify you can:

- [ ] Set up the development environment from scratch
- [ ] Write code that automatically formats and lints
- [ ] Use TypeScript across workspaces effectively
- [ ] Commit code that passes all quality gates
- [ ] Troubleshoot common configuration issues
- [ ] Navigate the documentation efficiently

### Next Steps

1. **Apply learnings**: Use the new workflow for all development work
2. **Explore documentation**: Read through the comprehensive guides when you have time
3. **Share knowledge**: Help teammates with any issues they encounter
4. **Provide feedback**: Suggest improvements to the documentation or processes

### Resources for Continued Learning

- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [ESLint Rules Documentation](https://eslint.org/docs/rules/)
- [Prettier Configuration Options](https://prettier.io/docs/en/configuration.html)
- [VS Code TypeScript Features](https://code.visualstudio.com/docs/languages/typescript)

### Feedback

Please provide feedback on:

- Exercise clarity and usefulness
- Difficulty progression
- Time estimates accuracy
- Additional exercises you'd like to see
- Overall workshop experience

**Your feedback helps improve the training for future team members!**

---

## 🆘 Help and Support

### When You're Stuck

1. **Check the documentation**: Most answers are in the `/docs` folder
2. **Use VS Code features**: Command palette, error messages, quick fixes
3. **Read error messages carefully**: They usually tell you exactly what's wrong
4. **Try the troubleshooting guide**: Common issues have documented solutions

### Getting Help

- **Immediate issues**: Ask in team chat
- **Configuration problems**: Check the troubleshooting guide
- **Feature requests**: Create a GitHub issue
- **Documentation updates**: Suggest improvements via team chat

Remember: These tools are designed to help you write better code faster. Don't fight them - learn to work with them and they'll make your development experience much more enjoyable!

🚀 **Happy coding and welcome to the improved development workflow!**
