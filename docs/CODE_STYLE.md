# Code Style Guide

## Overview

This guide defines the coding standards and style conventions for the monorepo project. These standards are automatically enforced through ESLint and Prettier configurations, ensuring consistency across all codebases.

## General Principles

### 1. Consistency

- Follow established patterns within the codebase
- Use the same naming conventions throughout
- Maintain consistent file organization

### 2. Readability

- Write self-documenting code
- Use meaningful names for variables, functions, and classes
- Structure code for easy understanding

### 3. Maintainability

- Keep functions and classes focused and small
- Use TypeScript types effectively
- Write comprehensive tests

### 4. Performance

- Avoid premature optimization
- Use appropriate data structures
- Consider bundle size impact

## Formatting Standards (Prettier)

These formatting rules are automatically applied by Prettier:

### Indentation

```typescript
// ✅ Use tabs for indentation
function example() {
	if (condition) {
		doSomething()
	}
}

// ❌ Don't use spaces
function example() {
	if (condition) {
		doSomething()
	}
}
```

### Quotes

```typescript
// ✅ Use single quotes
const message = 'Hello, world!'
const template = `Hello, ${name}!`

// ❌ Don't use double quotes (unless necessary)
const message = 'Hello, world!'
```

### Semicolons

```typescript
// ✅ No semicolons (Prettier removes them)
const value = getValue()
return result

// ❌ Don't add unnecessary semicolons
const value = getValue()
return result
```

### Trailing Commas

```typescript
// ✅ ES5 trailing commas (objects and arrays)
const config = {
	apiUrl: 'https://api.example.com',
	timeout: 5000,
}

const items = ['first', 'second', 'third']

// ❌ No trailing commas in function calls (ES5 limit)
function call(
	param1,
	param2 // ❌ Not allowed in ES5
) {}
```

## TypeScript Standards

### Type Definitions

```typescript
// ✅ Use interfaces for object shapes
interface User {
	id: string
	name: string
	email: string
	isActive: boolean
}

// ✅ Use type aliases for unions and primitives
type Status = 'pending' | 'approved' | 'rejected'
type UserId = string

// ✅ Use enums for fixed sets of values
enum UserRole {
	ADMIN = 'admin',
	USER = 'user',
	MODERATOR = 'moderator',
}
```

### Function Signatures

```typescript
// ✅ Explicit return types for public functions
function calculateTotal(items: CartItem[]): number {
	return items.reduce((sum, item) => sum + item.price, 0)
}

// ✅ Use arrow functions for simple operations
const multiply = (a: number, b: number): number => a * b

// ✅ Use function declarations for complex logic
function processUserData(user: User): ProcessedUser {
	// Complex processing logic
	return processedUser
}
```

### Variable Declarations

```typescript
// ✅ Use const by default
const API_BASE_URL = 'https://api.example.com'
const users = await fetchUsers()

// ✅ Use let when reassignment is needed
let currentIndex = 0
for (const item of items) {
	currentIndex++
}

// ❌ Avoid var
var oldStyle = 'avoid this'
```

### Type Annotations

```typescript
// ✅ Let TypeScript infer simple types
const count = 0 // inferred as number
const message = 'hello' // inferred as string

// ✅ Explicit types for complex structures
const config: ApiConfig = {
	baseUrl: 'https://api.example.com',
	timeout: 5000,
	retries: 3,
}

// ✅ Explicit types for function parameters
function processData(data: UserData, options: ProcessingOptions): void {
	// implementation
}
```

## Naming Conventions

### Variables and Functions

```typescript
// ✅ camelCase for variables and functions
const userName = 'john_doe'
const isLoggedIn = true
function calculateTotalPrice() {}
function getUserById() {}

// ❌ Don't use snake_case or PascalCase
const user_name = 'john_doe' // ❌
const IsLoggedIn = true // ❌
```

### Constants

```typescript
// ✅ SCREAMING_SNAKE_CASE for module-level constants
const API_BASE_URL = 'https://api.example.com'
const MAX_RETRY_ATTEMPTS = 3

// ✅ camelCase for local constants
function processData() {
	const defaultTimeout = 5000
	const maxRetries = 3
}
```

### Classes and Interfaces

```typescript
// ✅ PascalCase for classes
class UserService {
	constructor(private apiClient: ApiClient) {}
}

// ✅ PascalCase for interfaces
interface ApiResponse<T> {
	data: T
	status: number
	message: string
}

// ✅ PascalCase for types
type UserPreferences = {
	theme: 'light' | 'dark'
	language: string
}
```

### Files and Directories

```
✅ kebab-case for files and directories
src/
├── components/
│   ├── user-profile.vue
│   └── navigation-menu.vue
├── services/
│   ├── api-client.ts
│   └── user-service.ts
└── utils/
    ├── date-formatter.ts
    └── validation-helpers.ts
```

### Vue.js Specific Conventions

```vue
<!-- ✅ PascalCase for component names -->
<template>
	<UserProfile :user="currentUser" />
	<NavigationMenu />
</template>

<script setup lang="ts">
// ✅ camelCase for props and emits
interface Props {
	userId: string
	isVisible: boolean
}

const emit = defineEmits<{
	userSelected: [user: User]
	dialogClosed: []
}>()
</script>
```

## Code Organization

### File Structure

```typescript
// ✅ Standard file organization
// 1. Type imports first
import type { User, ApiResponse } from '@shared/types'

// 2. Library imports
import { reactive, computed } from 'vue'
import axios from 'axios'

// 3. Local imports
import { validateUser } from '../utils/validation'
import UserCard from './UserCard.vue'

// 4. Type definitions
interface ComponentState {
	users: User[]
	loading: boolean
}

// 5. Constants
const API_ENDPOINT = '/api/users'

// 6. Main logic
export default defineComponent({
	// component definition
})
```

### Function Organization

```typescript
// ✅ Organize functions logically
class UserService {
	// 1. Constructor
	constructor(private apiClient: ApiClient) {}

	// 2. Public methods
	async getUser(id: string): Promise<User> {
		return this.fetchUserData(id)
	}

	async updateUser(id: string, data: Partial<User>): Promise<User> {
		return this.saveUserData(id, data)
	}

	// 3. Private methods
	private async fetchUserData(id: string): Promise<User> {
		// implementation
	}

	private async saveUserData(id: string, data: Partial<User>): Promise<User> {
		// implementation
	}
}
```

## ESLint Rules Explained

### TypeScript Rules

```typescript
// ✅ Always use explicit function return types for exported functions
export function calculateTotal(items: Item[]): number {
	return items.reduce((sum, item) => sum + item.price, 0)
}

// ✅ Use type imports when importing only types
import type { User } from '@shared/types'
import { processUser } from '@shared/utils' // value import

// ✅ Prefer nullish coalescing over logical OR
const timeout = config.timeout ?? DEFAULT_TIMEOUT

// ❌ Avoid logical OR for default values
const timeout = config.timeout || DEFAULT_TIMEOUT // can be incorrect if timeout is 0
```

### General JavaScript Rules

```typescript
// ✅ Use === instead of ==
if (value === 'expected') {
	// handle
}

// ✅ No unused variables
function processData(data: unknown, _options?: ProcessOptions) {
	// prefix unused parameters with underscore
	return transformData(data)
}

// ✅ Consistent return statements
function getStatus(user: User): string {
	if (user.isActive) {
		return 'active'
	}
	return 'inactive' // always return at the end
}
```

### Vue.js Rules

```vue
<template>
	<!-- ✅ Use PascalCase for component names -->
	<UserProfile />
	<NavigationMenu />

	<!-- ✅ Use kebab-case for HTML attributes -->
	<UserCard :user-data="user" :is-visible="true" />

	<!-- ✅ Use v-bind shorthand -->
	<UserCard :data="userData" />

	<!-- ✅ Use v-on shorthand -->
	<button @click="handleClick">Click me</button>
</template>

<script setup lang="ts">
// ✅ Use composition API with script setup
const props = defineProps<{
	userData: User
	isVisible: boolean
}>()

const emit = defineEmits<{
	update: [user: User]
}>()
</script>
```

## Best Practices

### Error Handling

```typescript
// ✅ Use proper error types
class ApiError extends Error {
	constructor(
		message: string,
		public status: number,
		public code: string
	) {
		super(message)
		this.name = 'ApiError'
	}
}

// ✅ Handle errors appropriately
async function fetchUser(id: string): Promise<User> {
	try {
		const response = await apiClient.get(`/users/${id}`)
		return response.data
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) {
			throw new Error(`User ${id} not found`)
		}
		throw error // re-throw if not handled
	}
}
```

### Async/Await

```typescript
// ✅ Use async/await instead of Promises
async function loadUserData(): Promise<UserData> {
	const user = await fetchUser()
	const preferences = await fetchUserPreferences(user.id)
	return { user, preferences }
}

// ✅ Handle multiple async operations
async function loadDashboard(): Promise<DashboardData> {
	const [users, metrics, alerts] = await Promise.all([
		fetchUsers(),
		fetchMetrics(),
		fetchAlerts(),
	])

	return { users, metrics, alerts }
}
```

### Type Safety

```typescript
// ✅ Use type guards
function isUser(value: unknown): value is User {
	return (
		typeof value === 'object' &&
		value !== null &&
		'id' in value &&
		'name' in value
	)
}

// ✅ Use discriminated unions
type ApiResponse<T> =
	| { success: true; data: T }
	| { success: false; error: string }

function handleResponse<T>(response: ApiResponse<T>): T {
	if (response.success) {
		return response.data // TypeScript knows this is T
	}
	throw new Error(response.error) // TypeScript knows this has error
}
```

### Performance Considerations

```typescript
// ✅ Use readonly for immutable data
interface ReadonlyConfig {
	readonly apiUrl: string
	readonly timeout: number
	readonly features: readonly string[]
}

// ✅ Prefer const assertions for literal types
const themes = ['light', 'dark'] as const
type Theme = (typeof themes)[number] // 'light' | 'dark'

// ✅ Use object freezing for constants
const API_ENDPOINTS = Object.freeze({
	USERS: '/api/users',
	POSTS: '/api/posts',
	COMMENTS: '/api/comments',
} as const)
```

## Comments and Documentation

### When to Comment

```typescript
// ✅ Comment complex business logic
function calculateTax(income: number, region: string): number {
	// Tax calculation based on 2024 regional tax codes
	// See: https://tax-authority.gov/codes/2024
	const baseRate = getBaseRate(region)
	const brackets = getTaxBrackets(region)

	return calculateProgressiveTax(income, brackets, baseRate)
}

// ✅ Comment non-obvious decisions
function retryOperation<T>(
	operation: () => Promise<T>,
	maxRetries = 3
): Promise<T> {
	// Exponential backoff to avoid overwhelming the server
	const delay = Math.pow(2, attempt) * 1000
	// ...
}

// ❌ Don't comment obvious code
const user = getUser() // Gets the user ❌
```

### JSDoc for Public APIs

````typescript
/**
 * Calculates the total price including tax and discounts
 *
 * @param items - Array of cart items
 * @param taxRate - Tax rate as decimal (e.g., 0.08 for 8%)
 * @param discountCode - Optional discount code
 * @returns Total price after tax and discounts
 *
 * @example
 * ```typescript
 * const total = calculateTotal(
 *   [{ price: 100 }, { price: 50 }],
 *   0.08,
 *   'SAVE10'
 * )
 * ```
 */
export function calculateTotal(
	items: CartItem[],
	taxRate: number,
	discountCode?: string
): number {
	// implementation
}
````

## Testing Standards

### Test Organization

```typescript
// ✅ Organize tests clearly
describe('UserService', () => {
	describe('getUser', () => {
		it('should return user data for valid ID', async () => {
			// Arrange
			const userId = 'user-123'
			const expectedUser = { id: userId, name: 'John Doe' }
			mockApiClient.get.mockResolvedValue({ data: expectedUser })

			// Act
			const result = await userService.getUser(userId)

			// Assert
			expect(result).toEqual(expectedUser)
		})

		it('should throw error for invalid ID', async () => {
			// Arrange
			const invalidId = 'invalid'
			mockApiClient.get.mockRejectedValue(new ApiError('Not found', 404))

			// Act & Assert
			await expect(userService.getUser(invalidId)).rejects.toThrow(
				'User invalid not found'
			)
		})
	})
})
```

## Workspace-Specific Guidelines

### Frontend (Vue.js)

```vue
<template>
	<!-- ✅ Keep templates simple and readable -->
	<div class="user-profile">
		<UserAvatar :src="user.avatar" :alt="user.name" />
		<div class="user-info">
			<h2>{{ user.name }}</h2>
			<p>{{ user.email }}</p>
		</div>
	</div>
</template>

<script setup lang="ts">
// ✅ Use composition API with TypeScript
interface Props {
	user: User
}

const props = defineProps<Props>()

// ✅ Use computed for derived state
const displayName = computed(
	() => props.user.firstName + ' ' + props.user.lastName
)
</script>

<style scoped>
/* ✅ Use scoped styles */
.user-profile {
	display: flex;
	gap: 1rem;
	padding: 1rem;
}
</style>
```

### Backend (NestJS)

```typescript
// ✅ Use decorators properly
@Controller('users')
export class UsersController {
	constructor(private readonly usersService: UsersService) {}

	@Get(':id')
	@HttpCode(HttpStatus.OK)
	async getUser(@Param('id') id: string): Promise<UserDto> {
		return this.usersService.findById(id)
	}

	@Post()
	@HttpCode(HttpStatus.CREATED)
	async createUser(@Body() createUserDto: CreateUserDto): Promise<UserDto> {
		return this.usersService.create(createUserDto)
	}
}
```

### Shared Utilities

```typescript
// ✅ Export types and utilities clearly
// src/types/index.ts
export type { User, UserPreferences } from './user'
export type { ApiResponse, ApiError } from './api'

// src/utils/index.ts
export { validateEmail, validatePassword } from './validation'
export { formatDate, parseDate } from './date'
export { apiClient } from './api-client'
```

## IDE Integration

### VS Code Settings

The project is configured to work optimally with VS Code:

- **Auto-formatting**: Code is formatted on save using Prettier
- **Linting**: ESLint errors are shown in real-time
- **Type checking**: TypeScript errors are highlighted
- **Auto-imports**: Imports are automatically added and organized

### Recommended Workflow

1. **Write code**: Focus on functionality, let tools handle formatting
2. **Save frequently**: Auto-formatting and linting happen on save
3. **Fix issues**: Address ESLint and TypeScript errors as they appear
4. **Commit**: Pre-commit hooks ensure code quality

## Enforcement

These style guidelines are enforced through:

1. **ESLint**: Catches style and quality issues
2. **Prettier**: Automatically formats code
3. **TypeScript**: Enforces type safety
4. **Pre-commit hooks**: Prevents non-compliant code from being committed
5. **CI/CD**: Validates code quality in pull requests

## Resources

- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vue.js Style Guide](https://vuejs.org/style-guide/)
- [ESLint Rules](https://eslint.org/docs/rules/)
- [Prettier Configuration](https://prettier.io/docs/en/configuration.html)

## Questions?

For questions about code style:

1. Check this guide first
2. Look at existing code examples
3. Ask in team chat
4. Create an issue for clarification

Remember: The goal is consistent, maintainable, and readable code that the entire team can work with effectively.
