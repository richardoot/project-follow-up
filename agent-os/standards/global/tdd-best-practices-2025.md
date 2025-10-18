# Test-Driven Development (TDD) Best Practices for 2025

A comprehensive guide to modern Test-Driven Development practices, tools, and strategies for building robust software systems.

## Table of Contents

1. [Modern TDD Cycle and Methodology](#1-modern-tdd-cycle-and-methodology)
2. [TDD for JavaScript/TypeScript Applications](#2-tdd-for-javascripttypescript-applications)
3. [TDD for Vue.js Components and Composables](#3-tdd-for-vuejs-components-and-composables)
4. [TDD for Node.js APIs and Services](#4-tdd-for-nodejs-apis-and-services)
5. [Test Pyramid Strategy](#5-test-pyramid-strategy-unit-integration-e2e)
6. [Mocking and Testing Doubles Strategies](#6-mocking-and-testing-doubles-strategies)
7. [TDD Tools and Frameworks](#7-tdd-tools-and-frameworks-vitest-jest-playwright)
8. [BDD Integration](#8-bdd-behavior-driven-development-integration)
9. [Property-Based Testing Approaches](#9-property-based-testing-approaches)
10. [Test-First API Design](#10-test-first-api-design)
11. [Legacy Code Testing Strategies](#11-legacy-code-testing-strategies)
12. [Performance Testing in TDD](#12-performance-testing-in-tdd)
13. [Continuous Testing in CI/CD](#13-continuous-testing-in-cicd)
14. [Code Coverage and Quality Metrics](#14-code-coverage-and-quality-metrics)
15. [Common TDD Pitfalls and Solutions](#15-common-tdd-pitfalls-and-solutions)

---

## 1. Modern TDD Cycle and Methodology

### The Red-Green-Refactor Cycle

TDD in 2025 continues to follow the fundamental three-step cycle:

1. **Red**: Write a failing test for the intended behavior
2. **Green**: Write just enough code to make the test pass
3. **Refactor**: Clean up the code while keeping tests green

### 2025 Best Practices

#### Start with Clear Requirements
- Begin with a clear understanding of requirements or specifications
- Write focused and relevant tests that address specific behaviors
- Each test should focus on a single aspect of functionality

#### Atomic Test Design
```typescript
// Good: Atomic test focusing on one behavior
describe('UserValidator', () => {
  it('should return false for invalid email format', () => {
    const validator = new UserValidator();
    const result = validator.isValidEmail('invalid-email');
    expect(result).toBe(false);
  });
});

// Avoid: Testing multiple concerns in one test
it('should validate user data correctly', () => {
  // Multiple assertions testing different aspects
});
```

#### Progressive Complexity
- Start with the simplest test case first
- Begin with fundamental features before complex interactions
- Take small, incremental steps to avoid introducing unnecessary bugs

### Modern TDD Benefits for 2025

- **Clarifies Intent**: Tests serve as living documentation
- **Reduces Long-term Costs**: Early bug detection through test failures
- **Improves Design**: Encourages modular, loosely coupled code
- **Enables CI/CD**: Provides the foundation for automated deployment pipelines

---

## 2. TDD for JavaScript/TypeScript Applications

### Framework Recommendations for 2025

#### Vitest for New Projects
```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html']
    }
  }
})
```

#### TypeScript-First Approach
```typescript
// Example TDD cycle with TypeScript
interface Calculator {
  add(a: number, b: number): number;
}

// Red: Write failing test
describe('Calculator', () => {
  it('should add two numbers correctly', () => {
    const calculator = new Calculator();
    expect(calculator.add(2, 3)).toBe(5);
  });
});

// Green: Implement minimal code
class Calculator implements Calculator {
  add(a: number, b: number): number {
    return a + b;
  }
}
```

### Modern Testing Patterns

#### Test Structure and Organization
```typescript
// Recommended test file structure
describe('Feature: User Authentication', () => {
  describe('when user provides valid credentials', () => {
    it('should authenticate successfully', () => {
      // Arrange
      const authService = new AuthService();
      const credentials = { email: 'user@example.com', password: 'validPassword' };
      
      // Act
      const result = authService.authenticate(credentials);
      
      // Assert
      expect(result.isAuthenticated).toBe(true);
    });
  });
});
```

### TypeScript Benefits for TDD
- **Static Type Checking**: Catches type-related errors early
- **Better IDE Support**: Enhanced autocomplete and refactoring
- **Interface-Driven Development**: Define contracts before implementation

---

## 3. TDD for Vue.js Components and Composables

### Component Testing Strategy

#### Setup with Vitest and Vue Test Utils
```typescript
// Component test example
import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import UserCard from '../UserCard.vue'

describe('UserCard', () => {
  it('should display user name when provided', () => {
    const wrapper = mount(UserCard, {
      props: {
        user: { name: 'John Doe', email: 'john@example.com' }
      }
    })
    
    expect(wrapper.find('[data-testid="user-name"]').text()).toBe('John Doe')
  })
})
```

### Testing Composables

#### Independent Composables
```typescript
// useCounter.ts
import { ref } from 'vue'

export function useCounter(initialValue = 0) {
  const count = ref(initialValue)
  
  const increment = () => count.value++
  const decrement = () => count.value--
  
  return { count, increment, decrement }
}

// useCounter.test.ts
import { describe, it, expect } from 'vitest'
import { useCounter } from './useCounter'

describe('useCounter', () => {
  it('should initialize with default value', () => {
    const { count } = useCounter()
    expect(count.value).toBe(0)
  })
  
  it('should increment count', () => {
    const { count, increment } = useCounter(5)
    increment()
    expect(count.value).toBe(6)
  })
})
```

#### Lifecycle-Dependent Composables
```typescript
// withSetup helper for testing lifecycle hooks
function withSetup(composable: () => any) {
  let result: any
  const app = createApp({
    setup() {
      result = composable()
      return {}
    }
  })
  app.mount(document.createElement('div'))
  
  return [result, app]
}

// Testing composable with lifecycle hooks
describe('useApi', () => {
  it('should fetch data on mount', async () => {
    const mockFetch = vi.fn().mockResolvedValue({ data: 'test' })
    
    const [result] = withSetup(() => useApi('/api/users', { fetch: mockFetch }))
    
    await nextTick()
    expect(mockFetch).toHaveBeenCalledWith('/api/users')
    expect(result.data.value).toBe('test')
  })
})
```

### Vue 3 Testing Best Practices

- **Focus on User Interactions**: Test what users see and do
- **Test Component Contracts**: Props, events, and slots
- **Avoid Implementation Details**: Don't test internal component state
- **Use Data Test IDs**: Reliable selectors that won't break with styling changes

---

## 4. TDD for Node.js APIs and Services

### Modern Testing Approaches

#### Fastify with Node.js Native Testing
```typescript
// server.ts
import Fastify from 'fastify'

export async function buildServer() {
  const server = Fastify({ logger: true })
  
  server.get('/users/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    // Implementation
    return { id, name: 'User Name' }
  })
  
  return server
}

// server.test.ts
import { test } from 'node:test'
import assert from 'node:assert'
import { buildServer } from './server.js'

test('GET /users/:id returns user data', async (t) => {
  const server = await buildServer()
  
  const response = await server.inject({
    method: 'GET',
    url: '/users/123'
  })
  
  assert.strictEqual(response.statusCode, 200)
  const data = JSON.parse(response.payload)
  assert.strictEqual(data.id, '123')
  
  await server.close()
})
```

#### Express API Testing
```typescript
// Using supertest for Express APIs
import request from 'supertest'
import { app } from '../app'

describe('Users API', () => {
  describe('POST /users', () => {
    it('should create a new user', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com'
      }
      
      const response = await request(app)
        .post('/users')
        .send(userData)
        .expect(201)
      
      expect(response.body).toMatchObject({
        id: expect.any(String),
        name: userData.name,
        email: userData.email
      })
    })
  })
})
```

### TDD Workflow for APIs

1. **Write Failing Integration Test**: Test the API endpoint
2. **Implement Route Handler**: Minimal implementation to pass
3. **Add Business Logic**: Implement core functionality
4. **Refactor and Optimize**: Clean up code while maintaining tests

---

## 5. Test Pyramid Strategy (Unit, Integration, E2E)

### 2025 Test Pyramid Structure

```
        /\
       /  \     10% - E2E Tests
      /____\    (Cypress, Playwright)
     /      \
    /        \   20% - Integration Tests
   /__________\  (API tests, Component tests)
  /            \
 /              \ 70% - Unit Tests
/________________\ (Jest, Vitest)
```

### Unit Testing (Base Layer - 70%)
```typescript
// Fast, isolated unit tests
describe('OrderCalculator', () => {
  it('should calculate total with tax', () => {
    const calculator = new OrderCalculator()
    const items = [
      { price: 100, quantity: 2 },
      { price: 50, quantity: 1 }
    ]
    
    const total = calculator.calculateTotal(items, 0.1) // 10% tax
    expect(total).toBe(275) // (200 + 50) * 1.1
  })
})
```

### Integration Testing (Middle Layer - 20%)
```typescript
// Testing component interactions
describe('User Registration Flow', () => {
  it('should register user and send welcome email', async () => {
    const userService = new UserService(mockDatabase)
    const emailService = new EmailService(mockEmailProvider)
    const registrationService = new RegistrationService(userService, emailService)
    
    const result = await registrationService.register({
      email: 'user@example.com',
      password: 'password123'
    })
    
    expect(result.success).toBe(true)
    expect(mockEmailProvider.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'user@example.com',
        subject: 'Welcome!'
      })
    )
  })
})
```

### E2E Testing (Top Layer - 10%)
```typescript
// Playwright E2E test
import { test, expect } from '@playwright/test'

test('user can complete purchase flow', async ({ page }) => {
  await page.goto('/products')
  await page.click('[data-testid="add-to-cart"]')
  await page.click('[data-testid="checkout"]')
  
  await page.fill('[data-testid="email"]', 'user@example.com')
  await page.fill('[data-testid="card-number"]', '4242424242424242')
  
  await page.click('[data-testid="submit-payment"]')
  
  await expect(page.locator('[data-testid="success-message"]')).toBeVisible()
})
```

### Modern Pyramid Adaptations for 2025

- **Microservices Considerations**: Increased focus on contract testing
- **Component Testing**: Between unit and E2E for complex UI components
- **API-First Testing**: Service layer testing for backend APIs
- **Performance Testing**: Integrated at multiple pyramid levels

---

## 6. Mocking and Testing Doubles Strategies

### Types of Test Doubles

#### Stubs
```typescript
// Stub: Returns predefined responses
const userServiceStub = {
  getUser: (id: string) => Promise.resolve({
    id,
    name: 'Test User',
    email: 'test@example.com'
  })
}
```

#### Mocks
```typescript
// Mock: Verifies interactions
const mockEmailService = {
  send: vi.fn(),
  sendWelcomeEmail: vi.fn()
}

// Test verifies the mock was called correctly
expect(mockEmailService.send).toHaveBeenCalledWith({
  to: 'user@example.com',
  subject: 'Welcome',
  body: expect.any(String)
})
```

#### Spies
```typescript
// Spy: Observes calls to real methods
const userService = new UserService()
const getUserSpy = vi.spyOn(userService, 'getUser')

await userService.getUser('123')

expect(getUserSpy).toHaveBeenCalledWith('123')
```

### Modern Mocking Best Practices

#### Mock External Dependencies Only
```typescript
// Good: Mock external API calls
const mockApiClient = {
  get: vi.fn().mockResolvedValue({ data: mockUserData })
}

// Avoid: Mocking internal business logic
// This tests implementation, not behavior
const mockValidator = {
  validate: vi.fn().mockReturnValue(true)
}
```

#### Use Dependency Injection
```typescript
class UserService {
  constructor(
    private apiClient: ApiClient,
    private validator: UserValidator
  ) {}
  
  async createUser(userData: UserData) {
    if (!this.validator.validate(userData)) {
      throw new Error('Invalid user data')
    }
    
    return this.apiClient.post('/users', userData)
  }
}

// Test with injected mocks
const mockApiClient = { post: vi.fn() }
const mockValidator = { validate: vi.fn().mockReturnValue(true) }
const userService = new UserService(mockApiClient, mockValidator)
```

### Testing with MSW (Mock Service Worker)
```typescript
// API mocking at the network level
import { rest } from 'msw'
import { setupServer } from 'msw/node'

const server = setupServer(
  rest.get('/api/users/:id', (req, res, ctx) => {
    return res(
      ctx.json({
        id: req.params.id,
        name: 'Test User'
      })
    )
  })
)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

---

## 7. TDD Tools and Frameworks (Vitest, Jest, Playwright)

### Vitest - The Modern Choice

#### Why Vitest for 2025?
- **Native ESM Support**: Works with modern JavaScript modules
- **TypeScript First**: Built-in TypeScript support
- **Vite Integration**: Reuses Vite configuration
- **Performance**: Uses worker threads for parallel execution

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'html'],
      exclude: ['node_modules/', 'src/test/']
    }
  }
})
```

### Jest - Still Relevant

#### When to Use Jest
- Legacy projects with existing Jest infrastructure
- React Native applications
- Projects requiring extensive mocking capabilities

```typescript
// jest.config.js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.ts'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts'
  ]
}
```

### Playwright for E2E Testing

#### Modern E2E Testing Setup
```typescript
// playwright.config.ts
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } }
  ],
  
  webServer: {
    command: 'npm run dev',
    port: 3000,
    reuseExistingServer: !process.env.CI
  }
})
```

#### Page Object Model with Playwright
```typescript
// pages/LoginPage.ts
export class LoginPage {
  constructor(private page: Page) {}
  
  async login(email: string, password: string) {
    await this.page.fill('[data-testid="email"]', email)
    await this.page.fill('[data-testid="password"]', password)
    await this.page.click('[data-testid="login-button"]')
  }
  
  async expectLoginError() {
    await expect(this.page.locator('[data-testid="error-message"]')).toBeVisible()
  }
}

// tests/login.spec.ts
test('should show error for invalid credentials', async ({ page }) => {
  const loginPage = new LoginPage(page)
  
  await page.goto('/login')
  await loginPage.login('invalid@email.com', 'wrongpassword')
  await loginPage.expectLoginError()
})
```

### Tool Selection Guidelines for 2025

- **New Projects**: Vitest + Playwright
- **React Projects**: Vitest + React Testing Library + Playwright
- **Vue Projects**: Vitest + Vue Test Utils + Playwright
- **Legacy/Enterprise**: Jest + Cypress/Playwright (gradual migration)

---

## 8. BDD (Behavior-Driven Development) Integration

### BDD Methodology

BDD extends TDD by focusing on behavior specifications written in natural language that both technical and non-technical stakeholders can understand.

#### The Three Phases
1. **Discovery**: Collaborative conversations about examples
2. **Formulation**: Writing executable specifications
3. **Automation**: Converting specifications to automated tests

### Gherkin Syntax with Cucumber

```gherkin
# features/user-registration.feature
Feature: User Registration
  As a new user
  I want to register for an account
  So that I can access the application

  Scenario: Successful registration with valid data
    Given I am on the registration page
    When I fill in the registration form with valid data
    And I submit the form
    Then I should see a success message
    And I should receive a welcome email

  Scenario: Registration fails with invalid email
    Given I am on the registration page
    When I fill in the form with an invalid email
    And I submit the form
    Then I should see an error message
    And no account should be created
```

### Step Definitions
```typescript
// steps/registration.steps.ts
import { Given, When, Then } from '@cucumber/cucumber'
import { expect } from '@playwright/test'

Given('I am on the registration page', async function () {
  await this.page.goto('/register')
})

When('I fill in the registration form with valid data', async function () {
  await this.page.fill('[data-testid="email"]', 'user@example.com')
  await this.page.fill('[data-testid="password"]', 'validPassword123')
  await this.page.fill('[data-testid="confirmPassword"]', 'validPassword123')
})

Then('I should see a success message', async function () {
  await expect(this.page.locator('[data-testid="success-message"]')).toBeVisible()
})
```

### BDD + TDD Integration

```typescript
// Start with BDD scenario, then use TDD for implementation
describe('User Registration (BDD)', () => {
  describe('Given valid user data', () => {
    it('should create user account', async () => {
      // Red: Write failing test
      const userService = new UserService()
      const userData = { email: 'test@example.com', password: 'password123' }
      
      const result = await userService.register(userData)
      
      expect(result.success).toBe(true)
      expect(result.user.email).toBe(userData.email)
    })
  })
})
```

### Modern BDD Tools for 2025

- **Cucumber.js**: Traditional Gherkin-based BDD
- **Jest-Cucumber**: BDD with Jest integration
- **Vitest + Custom Matchers**: Lightweight BDD approach

### BDD Best Practices

- **Start with Examples**: Use concrete examples to explore requirements
- **Collaborative Writing**: Include stakeholders in scenario creation
- **Maintain Living Documentation**: Keep scenarios up-to-date with implementation
- **Focus on User Value**: Write scenarios from user perspective

---

## 9. Property-Based Testing Approaches

### Introduction to Property-Based Testing

Property-based testing generates random inputs to verify that certain properties hold true for all valid inputs, rather than testing specific examples.

### Fast-Check for JavaScript/TypeScript

```typescript
import fc from 'fast-check'

// Property: Adding zero doesn't change the value
describe('Calculator Properties', () => {
  it('adding zero should not change the value', () => {
    fc.assert(fc.property(fc.integer(), (n) => {
      const calculator = new Calculator()
      expect(calculator.add(n, 0)).toBe(n)
    }))
  })
  
  it('addition should be commutative', () => {
    fc.assert(fc.property(
      fc.integer(), 
      fc.integer(), 
      (a, b) => {
        const calculator = new Calculator()
        expect(calculator.add(a, b)).toBe(calculator.add(b, a))
      }
    ))
  })
})
```

### Generating Complex Test Data

```typescript
// Generate user objects with various properties
const userArbitrary = fc.record({
  id: fc.nat(),
  name: fc.string({ minLength: 1, maxLength: 50 }),
  email: fc.emailAddress(),
  age: fc.integer({ min: 18, max: 120 }),
  roles: fc.array(fc.constantFrom('admin', 'user', 'moderator'))
})

describe('User Validation Properties', () => {
  it('should validate all generated users', () => {
    fc.assert(fc.property(userArbitrary, (user) => {
      const validator = new UserValidator()
      const result = validator.validate(user)
      
      // Property: All generated users should pass validation
      expect(result.isValid).toBe(true)
    }))
  })
})
```

### Shrinking for Minimal Failing Cases

```typescript
// Fast-check automatically shrinks failing cases
describe('String Processing', () => {
  it('should handle all string inputs', () => {
    fc.assert(fc.property(fc.string(), (input) => {
      const processor = new StringProcessor()
      
      // This will fail and fast-check will find the minimal failing case
      expect(() => processor.process(input)).not.toThrow()
    }))
  })
})
```

### Integration with Traditional TDD

```typescript
// Combine property-based tests with example-based tests
describe('Array Utils', () => {
  // Example-based tests for specific cases
  it('should reverse simple array', () => {
    expect(reverse([1, 2, 3])).toEqual([3, 2, 1])
  })
  
  // Property-based test for general behavior
  it('reversing twice should return original array', () => {
    fc.assert(fc.property(fc.array(fc.integer()), (arr) => {
      expect(reverse(reverse(arr))).toEqual(arr)
    }))
  })
})
```

### Property-Based Testing Strategies

- **Invariants**: Properties that should always hold
- **Round-Trip Properties**: Operations that should cancel each other
- **Metamorphic Properties**: Relationships between inputs and outputs
- **Model-Based Testing**: Compare against a simpler reference implementation

---

## 10. Test-First API Design

### Contract-First Development

Start by defining API contracts before implementation, ensuring all stakeholders agree on the interface.

#### OpenAPI-First Approach

```yaml
# api-spec.yaml
openapi: 3.0.0
info:
  title: User Management API
  version: 1.0.0

paths:
  /users:
    post:
      summary: Create a new user
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreateUserRequest'
      responses:
        '201':
          description: User created successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
        '400':
          description: Invalid input data

components:
  schemas:
    CreateUserRequest:
      type: object
      required:
        - email
        - password
      properties:
        email:
          type: string
          format: email
        password:
          type: string
          minLength: 8
        name:
          type: string
    
    User:
      type: object
      properties:
        id:
          type: string
          format: uuid
        email:
          type: string
          format: email
        name:
          type: string
        createdAt:
          type: string
          format: date-time
```

#### Contract Testing

```typescript
// Test API against contract before implementation
describe('User API Contract', () => {
  it('should match OpenAPI specification', async () => {
    const response = await request(app)
      .post('/users')
      .send({
        email: 'test@example.com',
        password: 'securePassword123',
        name: 'Test User'
      })
      .expect(201)
    
    // Validate response against OpenAPI schema
    expect(response.body).toMatchSchema({
      type: 'object',
      required: ['id', 'email', 'name', 'createdAt'],
      properties: {
        id: { type: 'string', format: 'uuid' },
        email: { type: 'string', format: 'email' },
        name: { type: 'string' },
        createdAt: { type: 'string', format: 'date-time' }
      }
    })
  })
})
```

### TDD for GraphQL APIs

```typescript
// GraphQL schema-first approach
const typeDefs = `
  type User {
    id: ID!
    email: String!
    name: String
    posts: [Post!]!
  }
  
  type Post {
    id: ID!
    title: String!
    content: String!
    author: User!
  }
  
  type Query {
    user(id: ID!): User
    users: [User!]!
  }
  
  type Mutation {
    createUser(input: CreateUserInput!): User!
  }
  
  input CreateUserInput {
    email: String!
    name: String
    password: String!
  }
`

// Test resolvers with TDD
describe('User Resolvers', () => {
  it('should create user with valid input', async () => {
    const mutation = `
      mutation CreateUser($input: CreateUserInput!) {
        createUser(input: $input) {
          id
          email
          name
        }
      }
    `
    
    const variables = {
      input: {
        email: 'test@example.com',
        name: 'Test User',
        password: 'securePassword123'
      }
    }
    
    const result = await testServer.executeOperation({
      query: mutation,
      variables
    })
    
    expect(result.data?.createUser).toMatchObject({
      id: expect.any(String),
      email: 'test@example.com',
      name: 'Test User'
    })
  })
})
```

### API Testing Strategies

#### Test Pyramid for APIs

```typescript
// Unit tests for business logic
describe('UserService', () => {
  it('should validate email format', () => {
    const userService = new UserService()
    expect(() => userService.validateEmail('invalid-email')).toThrow()
  })
})

// Integration tests for data layer
describe('UserRepository', () => {
  it('should save user to database', async () => {
    const repository = new UserRepository(testDatabase)
    const user = await repository.create({
      email: 'test@example.com',
      password: 'hashedPassword'
    })
    
    expect(user.id).toBeDefined()
    expect(user.email).toBe('test@example.com')
  })
})

// Contract tests for API endpoints
describe('Users API', () => {
  it('should handle create user request', async () => {
    const response = await request(app)
      .post('/api/users')
      .send({ email: 'test@example.com', password: 'password123' })
      .expect(201)
    
    expect(response.body).toHaveProperty('id')
  })
})
```

---

## 11. Legacy Code Testing Strategies

### The Legacy Code Change Algorithm

When working with legacy code without tests, follow this systematic approach:

1. **Identify Change Points**: Locate where changes need to be made
2. **Find Test Points**: Determine where tests can be written
3. **Break Dependencies**: Remove dependencies that prevent testing
4. **Write Characterization Tests**: Capture current behavior
5. **Make Changes**: Implement new functionality safely
6. **Refactor**: Improve code while maintaining behavior

### Characterization Tests (Golden Master)

```typescript
// Capture existing behavior, even if it's incorrect
describe('Legacy Calculator', () => {
  it('should maintain current behavior for edge cases', () => {
    const calculator = new LegacyCalculator()
    
    // These might be bugs, but we're documenting current behavior
    expect(calculator.divide(10, 0)).toBe(Infinity)
    expect(calculator.calculate('2 + 2 * 3')).toBe(8) // Wrong precedence
    expect(calculator.formatResult(null)).toBe('null')
  })
})
```

### Approval Testing Pattern

```typescript
import { verify } from 'approvals'

describe('Legacy Report Generator', () => {
  it('should generate same report output', async () => {
    const generator = new LegacyReportGenerator()
    const data = getSampleData()
    
    const report = await generator.generateReport(data)
    
    // Compare against approved output file
    verify(report)
  })
})
```

### Breaking Dependencies with Seams

#### Extract and Override Pattern

```typescript
// Legacy code with hard dependency
class LegacyUserService {
  createUser(userData: any) {
    // Hard to test due to direct database access
    const connection = mysql.createConnection(config)
    const result = connection.query('INSERT INTO users...', userData)
    
    // Hard to test due to direct email service call
    sendEmail(userData.email, 'Welcome!')
    
    return result
  }
}

// Create seam for testing
class TestableUserService extends LegacyUserService {
  protected getDatabaseConnection() {
    return this.mockConnection || super.getDatabaseConnection()
  }
  
  protected sendEmail(email: string, message: string) {
    if (this.mockEmailService) {
      return this.mockEmailService.send(email, message)
    }
    return super.sendEmail(email, message)
  }
}

// Test with dependency injection
describe('Legacy User Service', () => {
  it('should create user with mocked dependencies', () => {
    const service = new TestableUserService()
    service.mockConnection = mockDatabase
    service.mockEmailService = mockEmailService
    
    const result = service.createUser({ email: 'test@example.com' })
    
    expect(mockEmailService.send).toHaveBeenCalled()
  })
})
```

### Strangler Fig Pattern

```typescript
// Gradually replace legacy code with new implementation
class ModernUserService {
  constructor(
    private legacyService: LegacyUserService,
    private featureFlags: FeatureFlags
  ) {}
  
  async createUser(userData: CreateUserRequest): Promise<User> {
    if (this.featureFlags.isEnabled('new-user-creation')) {
      return this.createUserNew(userData)
    }
    
    // Delegate to legacy implementation
    return this.legacyService.createUser(userData)
  }
  
  private async createUserNew(userData: CreateUserRequest): Promise<User> {
    // New TDD-implemented functionality
    const validator = new UserValidator()
    validator.validate(userData)
    
    const repository = new UserRepository()
    return repository.create(userData)
  }
}
```

### Adding Tests to Legacy Code

#### Bug-Driven Testing

```typescript
// When fixing a bug, first write a test that reproduces it
describe('Legacy Date Parser Bug Fix', () => {
  it('should handle leap year edge case', () => {
    const parser = new LegacyDateParser()
    
    // This test initially fails, reproducing the bug
    expect(() => parser.parse('2020-02-29')).not.toThrow()
    
    // After fixing, this test ensures the bug doesn't reappear
  })
})
```

#### Mikado Method

```typescript
// Break down large refactoring into smaller, testable steps
describe('Legacy Order Processing Refactoring', () => {
  // Step 1: Extract order validation
  it('should validate order before processing', () => {
    const validator = new OrderValidator()
    const order = createSampleOrder()
    
    expect(() => validator.validate(order)).not.toThrow()
  })
  
  // Step 2: Extract payment processing
  it('should process payment separately', () => {
    const processor = new PaymentProcessor()
    const payment = createSamplePayment()
    
    expect(processor.process(payment)).toMatchObject({
      success: true,
      transactionId: expect.any(String)
    })
  })
})
```

### Legacy Code Modernization Strategy

1. **Safety First**: Always add characterization tests before making changes
2. **Incremental Progress**: Make small, safe changes consistently
3. **Extract Pure Functions**: Move logic to testable, pure functions
4. **Dependency Injection**: Make dependencies explicit and mockable
5. **Feature Flags**: Use feature toggles to gradually roll out new code

---

## 12. Performance Testing in TDD

### Performance Testing Philosophy in TDD

Integrate performance considerations early in the development cycle rather than treating them as an afterthought.

### Unit-Level Performance Tests

```typescript
describe('Performance: String Processing', () => {
  it('should process large strings efficiently', () => {
    const processor = new StringProcessor()
    const largeString = 'a'.repeat(100000)
    
    const start = performance.now()
    const result = processor.process(largeString)
    const duration = performance.now() - start
    
    expect(duration).toBeLessThan(100) // Should complete in <100ms
    expect(result).toBeDefined()
  })
  
  it('should have consistent performance', () => {
    const processor = new StringProcessor()
    const input = 'test string'
    const measurements: number[] = []
    
    // Run multiple iterations
    for (let i = 0; i < 100; i++) {
      const start = performance.now()
      processor.process(input)
      measurements.push(performance.now() - start)
    }
    
    const average = measurements.reduce((a, b) => a + b) / measurements.length
    const standardDeviation = Math.sqrt(
      measurements.reduce((acc, val) => acc + Math.pow(val - average, 2), 0) / measurements.length
    )
    
    expect(standardDeviation).toBeLessThan(5) // Low variance
  })
})
```

### Memory Usage Testing

```typescript
describe('Memory Performance', () => {
  it('should not leak memory during processing', () => {
    const processor = new DataProcessor()
    const initialMemory = process.memoryUsage().heapUsed
    
    // Process large amount of data
    for (let i = 0; i < 1000; i++) {
      processor.processData(generateTestData(1000))
    }
    
    // Force garbage collection if available
    if (global.gc) {
      global.gc()
    }
    
    const finalMemory = process.memoryUsage().heapUsed
    const memoryIncrease = finalMemory - initialMemory
    
    expect(memoryIncrease).toBeLessThan(10 * 1024 * 1024) // Less than 10MB
  })
})
```

### Load Testing with k6

```javascript
// load-test.js
import http from 'k6/http'
import { check, sleep } from 'k6'

export const options = {
  stages: [
    { duration: '30s', target: 20 },
    { duration: '1m', target: 20 },
    { duration: '30s', target: 0 }
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests under 500ms
    http_req_failed: ['rate<0.1']     // Error rate under 10%
  }
}

export default function() {
  const response = http.post('http://localhost:3000/api/users', {
    email: `user-${Math.random()}@example.com`,
    password: 'testPassword123'
  })
  
  check(response, {
    'status is 201': (r) => r.status === 201,
    'response time < 500ms': (r) => r.timings.duration < 500
  })
  
  sleep(1)
}
```

### Benchmarking with Vitest

```typescript
// vitest.bench.ts
import { bench, describe } from 'vitest'

describe('Algorithm Performance', () => {
  const data = generateLargeDataset(10000)
  
  bench('Linear Search', () => {
    linearSearch(data, 'target')
  })
  
  bench('Binary Search', () => {
    binarySearch(data, 'target')
  })
  
  bench('Hash Lookup', () => {
    hashLookup(data, 'target')
  })
})
```

### Performance Testing in CI/CD

```yaml
# GitHub Actions performance testing
name: Performance Tests

on: [push, pull_request]

jobs:
  performance:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run performance tests
        run: npm run test:performance
        
      - name: Run load tests
        run: |
          npm start &
          sleep 10
          npx k6 run load-test.js
          
      - name: Performance regression check
        run: npm run benchmark:compare
```

### Performance Monitoring

```typescript
// Continuous performance monitoring
class PerformanceMonitor {
  private metrics: Map<string, number[]> = new Map()
  
  measure<T>(name: string, fn: () => T): T {
    const start = performance.now()
    const result = fn()
    const duration = performance.now() - start
    
    if (!this.metrics.has(name)) {
      this.metrics.set(name, [])
    }
    this.metrics.get(name)!.push(duration)
    
    return result
  }
  
  getStats(name: string) {
    const measurements = this.metrics.get(name) || []
    return {
      count: measurements.length,
      average: measurements.reduce((a, b) => a + b, 0) / measurements.length,
      min: Math.min(...measurements),
      max: Math.max(...measurements)
    }
  }
}

// Usage in tests
const monitor = new PerformanceMonitor()

describe('API Performance', () => {
  it('should maintain response time SLA', async () => {
    const result = await monitor.measure('user-creation', async () => {
      return await createUser({ email: 'test@example.com' })
    })
    
    const stats = monitor.getStats('user-creation')
    expect(stats.average).toBeLessThan(200) // Average under 200ms
  })
})
```

---

## 13. Continuous Testing in CI/CD

### CI/CD Pipeline Integration

Modern CI/CD pipelines make testing an integral part of the development workflow, providing fast feedback and preventing regressions.

### GitHub Actions Workflow

```yaml
# .github/workflows/ci.yml
name: Continuous Testing

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        node-version: [18, 20]
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Lint code
        run: npm run lint
        
      - name: Type check
        run: npm run type-check
        
      - name: Run unit tests
        run: npm run test:unit
        
      - name: Run integration tests
        run: npm run test:integration
        
      - name: Build application
        run: npm run build
        
      - name: Run E2E tests
        run: npm run test:e2e
        
      - name: Upload coverage reports
        uses: codecov/codecov-action@v3
        with:
          file: ./coverage/lcov.info
          
  performance:
    runs-on: ubuntu-latest
    needs: test
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Start application
        run: |
          npm run build
          npm start &
          sleep 30
          
      - name: Run load tests
        run: |
          npm install -g k6
          k6 run tests/load/api-load-test.js
          
      - name: Performance regression check
        run: npm run test:benchmark
```

### Multi-Stage Testing Pipeline

```yaml
# docker-compose.test.yml
version: '3.8'

services:
  app:
    build: .
    environment:
      - NODE_ENV=test
    depends_on:
      - db
      - redis
      
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: testdb
      POSTGRES_USER: testuser
      POSTGRES_PASSWORD: testpass
      
  redis:
    image: redis:7-alpine
    
  test-runner:
    build: .
    command: npm run test:all
    depends_on:
      - app
      - db
      - redis
    environment:
      - NODE_ENV=test
      - DATABASE_URL=postgresql://testuser:testpass@db:5432/testdb
      - REDIS_URL=redis://redis:6379
```

### Test Parallelization

```typescript
// vitest.config.ts - Parallel test execution
export default defineConfig({
  test: {
    pool: 'threads',
    poolOptions: {
      threads: {
        minThreads: 2,
        maxThreads: 4
      }
    },
    fileParallelism: true,
    isolate: true
  }
})
```

### Flaky Test Detection

```typescript
// scripts/flaky-test-detector.js
const { execSync } = require('child_process')

const runCount = 50
const failures = new Map()

for (let i = 0; i < runCount; i++) {
  try {
    execSync('npm test', { stdio: 'pipe' })
    console.log(`Run ${i + 1}: ✅ PASS`)
  } catch (error) {
    const output = error.stdout.toString()
    const failedTests = extractFailedTests(output)
    
    failedTests.forEach(test => {
      failures.set(test, (failures.get(test) || 0) + 1)
    })
    
    console.log(`Run ${i + 1}: ❌ FAIL`)
  }
}

// Report flaky tests
const flakyThreshold = 0.1 // 10% failure rate
failures.forEach((count, test) => {
  const flakyRate = count / runCount
  if (flakyRate > flakyThreshold) {
    console.log(`🔥 FLAKY TEST: ${test} (${(flakyRate * 100).toFixed(1)}% failure rate)`)
  }
})
```

### Test Result Reporting

```typescript
// Custom test reporter
import { BaseReporter } from 'vitest'
import type { File, Reporter } from 'vitest'

export class SlackReporter extends BaseReporter implements Reporter {
  async onFinished(files: File[]) {
    const stats = this.getTestStats(files)
    
    if (stats.failed > 0) {
      await this.sendSlackNotification({
        text: `❌ Tests Failed: ${stats.failed}/${stats.total}`,
        color: 'danger',
        fields: [
          { title: 'Failed Tests', value: stats.failed, short: true },
          { title: 'Passed Tests', value: stats.passed, short: true },
          { title: 'Duration', value: `${stats.duration}ms`, short: true }
        ]
      })
    }
  }
  
  private async sendSlackNotification(message: any) {
    // Slack webhook implementation
  }
}
```

### Branch Protection with Tests

```yaml
# .github/branch-protection.yml
protection_rules:
  main:
    required_status_checks:
      strict: true
      contexts:
        - "test (18)"
        - "test (20)"
        - "performance"
        - "lint"
        - "type-check"
    enforce_admins: true
    required_pull_request_reviews:
      required_approving_review_count: 2
    restrictions: null
```

### Continuous Testing Best Practices

1. **Fast Feedback**: Unit tests run in under 30 seconds
2. **Fail Fast**: Stop pipeline on first failure for quick feedback
3. **Test Isolation**: Tests don't depend on external state
4. **Parallel Execution**: Utilize multiple cores/containers
5. **Flaky Test Management**: Identify and fix unreliable tests
6. **Coverage Gates**: Enforce minimum coverage thresholds
7. **Performance Budgets**: Set and enforce performance limits

---

## 14. Code Coverage and Quality Metrics

### Understanding Coverage Metrics

Code coverage measures how much of your code is executed during testing, but it's important to understand what different metrics mean and their limitations.

### Types of Coverage

```typescript
// Line Coverage - Most basic metric
function calculateDiscount(price: number, userType: string): number {
  if (userType === 'premium') {    // ✅ Covered
    return price * 0.8             // ✅ Covered
  }
  
  return price                     // ❌ Not covered in this test
}

// Branch Coverage - Covers all decision paths
describe('Discount Calculator', () => {
  it('should apply premium discount', () => {
    expect(calculateDiscount(100, 'premium')).toBe(80)
    // This test has 50% line coverage but only covers the premium branch
  })
  
  it('should return full price for regular users', () => {
    expect(calculateDiscount(100, 'regular')).toBe(100)
    // This test covers the remaining branch
  })
})
```

### Setting Up Coverage with Vitest

```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'html', 'lcov'],
      reportsDirectory: './coverage',
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/types.ts'
      ],
      thresholds: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80
        },
        // Per-file thresholds
        'src/core/': {
          branches: 90,
          functions: 90,
          lines: 90,
          statements: 90
        }
      }
    }
  }
})
```

### Quality Metrics Beyond Coverage

#### Cyclomatic Complexity
```typescript
// High complexity - hard to test completely
function processOrder(order: Order, user: User, inventory: Inventory): Result {
  if (user.type === 'premium') {
    if (order.total > 1000) {
      if (inventory.hasStock(order.items)) {
        if (user.hasValidPayment()) {
          // ... complex logic
          return { success: true }
        } else {
          return { success: false, error: 'Invalid payment' }
        }
      } else {
        return { success: false, error: 'Out of stock' }
      }
    } else {
      // ... more branches
    }
  } else {
    // ... even more branches
  }
}

// Refactored for better testability
class OrderProcessor {
  process(order: Order, user: User, inventory: Inventory): Result {
    const validationResult = this.validateOrder(order, user, inventory)
    if (!validationResult.isValid) {
      return { success: false, error: validationResult.error }
    }
    
    return this.executeOrder(order, user)
  }
  
  private validateOrder(order: Order, user: User, inventory: Inventory): ValidationResult {
    // Separate, testable validation logic
  }
  
  private executeOrder(order: Order, user: User): Result {
    // Separate, testable execution logic
  }
}
```

### Coverage Collection Strategies

#### Differential Coverage
```bash
# Only check coverage for changed files
npx vitest --coverage --changed
```

#### Integration with CI
```yaml
# GitHub Actions coverage check
- name: Check coverage
  run: |
    npm run test:coverage
    npm run coverage:check
    
- name: Comment PR with coverage
  uses: marocchino/sticky-pull-request-comment@v2
  with:
    recreate: true
    path: coverage/coverage-summary.json
```

### Quality Gates

```typescript
// coverage-check.js
const fs = require('fs')
const path = require('path')

const coveragePath = path.join(__dirname, 'coverage', 'coverage-summary.json')
const coverage = JSON.parse(fs.readFileSync(coveragePath, 'utf8'))

const thresholds = {
  statements: 80,
  branches: 75,
  functions: 80,
  lines: 80
}

const total = coverage.total

const failures = []

Object.entries(thresholds).forEach(([metric, threshold]) => {
  const actual = total[metric].pct
  if (actual < threshold) {
    failures.push(`${metric}: ${actual}% < ${threshold}%`)
  }
})

if (failures.length > 0) {
  console.error('❌ Coverage thresholds not met:')
  failures.forEach(failure => console.error(`  - ${failure}`))
  process.exit(1)
} else {
  console.log('✅ All coverage thresholds met')
}
```

### Mutation Testing

```typescript
// Using Stryker.js for mutation testing
// stryker.conf.js
module.exports = {
  packageManager: 'npm',
  reporters: ['html', 'clear-text', 'progress'],
  testRunner: 'vitest',
  coverageAnalysis: 'perTest',
  mutate: [
    'src/**/*.ts',
    '!src/**/*.test.ts',
    '!src/**/*.spec.ts'
  ],
  thresholds: {
    high: 80,
    low: 60,
    break: 50
  }
}
```

### Coverage Anti-Patterns to Avoid

```typescript
// ❌ Bad: Testing for coverage without meaningful assertions
describe('Bad Coverage Example', () => {
  it('should call all methods', () => {
    const service = new UserService()
    service.createUser({}) // No assertion
    service.updateUser()   // No assertion
    service.deleteUser()   // No assertion
    // 100% coverage, 0% confidence
  })
})

// ✅ Good: Meaningful tests that happen to provide coverage
describe('Good Coverage Example', () => {
  it('should create user with valid data', () => {
    const service = new UserService()
    const user = service.createUser({
      email: 'test@example.com',
      name: 'Test User'
    })
    
    expect(user.id).toBeDefined()
    expect(user.email).toBe('test@example.com')
    expect(user.createdAt).toBeInstanceOf(Date)
  })
})
```

### Coverage Reporting Tools Integration

#### SonarQube Integration
```yaml
# sonar-project.properties
sonar.projectKey=my-project
sonar.sources=src
sonar.tests=src
sonar.test.inclusions=**/*.test.ts,**/*.spec.ts
sonar.javascript.lcov.reportPaths=coverage/lcov.info
sonar.coverage.exclusions=**/*.test.ts,**/*.spec.ts
```

#### Codecov Integration
```yaml
# codecov.yml
coverage:
  status:
    project:
      default:
        target: 80%
        threshold: 1%
    patch:
      default:
        target: 70%
```

### Best Practices for Coverage

1. **Use Coverage as a Guide, Not a Goal**: High coverage doesn't guarantee good tests
2. **Focus on Critical Paths**: Prioritize testing business-critical functionality
3. **Combine Multiple Metrics**: Use line, branch, and function coverage together
4. **Review Coverage Reports**: Identify untested edge cases
5. **Set Realistic Thresholds**: Balance coverage goals with development velocity
6. **Exclude Irrelevant Files**: Don't measure coverage for test files, configs, or type definitions

---

## 15. Common TDD Pitfalls and Solutions

### Most Critical Anti-Patterns in 2025

Based on industry research and practitioner feedback, here are the most problematic TDD anti-patterns and their solutions:

### 1. The Liar - False Security

**Problem**: Tests that run but don't actually test what they claim to test.

```typescript
// ❌ The Liar - Test passes but doesn't verify behavior
describe('UserService', () => {
  it('should validate email format', () => {
    const service = new UserService()
    service.validateEmail('invalid-email') // No assertion!
    // Test passes but validates nothing
  })
})

// ✅ Solution - Proper assertions
describe('UserService', () => {
  it('should throw error for invalid email format', () => {
    const service = new UserService()
    expect(() => service.validateEmail('invalid-email')).toThrow('Invalid email format')
  })
  
  it('should return true for valid email', () => {
    const service = new UserService()
    expect(service.validateEmail('user@example.com')).toBe(true)
  })
})
```

### 2. Excessive Setup - Brittle Tests

**Problem**: Tests requiring hundreds of lines of setup code.

```typescript
// ❌ Excessive Setup
describe('OrderProcessor', () => {
  it('should process premium order', () => {
    // 50+ lines of setup
    const database = new MockDatabase()
    database.addTable('users')
    database.addTable('orders')
    database.addTable('products')
    // ... many more setup lines
    
    const user = new User(/* complex setup */)
    const order = new Order(/* complex setup */)
    const inventory = new Inventory(/* complex setup */)
    
    // Actual test is buried in setup
    const result = processor.process(order, user, inventory)
    expect(result.success).toBe(true)
  })
})

// ✅ Solution - Factory pattern and test utilities
class TestDataBuilder {
  static createValidOrder(overrides = {}) {
    return {
      id: '123',
      total: 100,
      items: [{ id: 'item1', quantity: 1 }],
      ...overrides
    }
  }
  
  static createPremiumUser(overrides = {}) {
    return {
      id: 'user123',
      type: 'premium',
      hasValidPayment: true,
      ...overrides
    }
  }
}

describe('OrderProcessor', () => {
  it('should process premium order', () => {
    const order = TestDataBuilder.createValidOrder()
    const user = TestDataBuilder.createPremiumUser()
    
    const result = processor.process(order, user)
    expect(result.success).toBe(true)
  })
})
```

### 3. Ignoring Refactoring - Technical Debt

**Problem**: Skipping the "Refactor" step in Red-Green-Refactor.

```typescript
// ❌ Ignoring refactoring leads to duplication
describe('Calculator', () => {
  it('should add positive numbers', () => {
    const calc = new Calculator()
    const result = calc.add(2, 3)
    expect(result).toBe(5)
  })
  
  it('should add negative numbers', () => {
    const calc = new Calculator() // Duplication
    const result = calc.add(-2, -3)
    expect(result).toBe(-5)
  })
  
  it('should add mixed numbers', () => {
    const calc = new Calculator() // More duplication
    const result = calc.add(-2, 3)
    expect(result).toBe(1)
  })
})

// ✅ Solution - Refactor tests to remove duplication
describe('Calculator', () => {
  let calculator: Calculator
  
  beforeEach(() => {
    calculator = new Calculator()
  })
  
  describe('addition', () => {
    it.each([
      { a: 2, b: 3, expected: 5, description: 'positive numbers' },
      { a: -2, b: -3, expected: -5, description: 'negative numbers' },
      { a: -2, b: 3, expected: 1, description: 'mixed numbers' }
    ])('should add $description correctly', ({ a, b, expected }) => {
      expect(calculator.add(a, b)).toBe(expected)
    })
  })
})
```

### 4. Testing Implementation Instead of Behavior

**Problem**: Tests that are too tightly coupled to implementation details.

```typescript
// ❌ Testing implementation details
describe('UserService', () => {
  it('should call repository.save when creating user', () => {
    const mockRepo = { save: jest.fn() }
    const service = new UserService(mockRepo)
    
    service.createUser({ email: 'test@example.com' })
    
    expect(mockRepo.save).toHaveBeenCalled() // Testing HOW, not WHAT
  })
})

// ✅ Testing behavior/outcomes
describe('UserService', () => {
  it('should return created user with ID when creating user', async () => {
    const service = new UserService(mockRepository)
    
    const result = await service.createUser({ 
      email: 'test@example.com',
      name: 'Test User'
    })
    
    expect(result).toMatchObject({
      id: expect.any(String),
      email: 'test@example.com',
      name: 'Test User',
      createdAt: expect.any(Date)
    })
  })
})
```

### 5. Complex Tests with Multiple Assertions

**Problem**: Tests that verify multiple unrelated behaviors.

```typescript
// ❌ Complex test doing too much
describe('OrderService', () => {
  it('should handle complete order flow', async () => {
    const service = new OrderService()
    
    // Creating user
    const user = await service.createUser({ email: 'test@example.com' })
    expect(user.id).toBeDefined()
    
    // Adding products
    const product = await service.addProduct({ name: 'Test Product' })
    expect(product.name).toBe('Test Product')
    
    // Creating order
    const order = await service.createOrder(user.id, [product.id])
    expect(order.status).toBe('pending')
    
    // Processing payment
    const payment = await service.processPayment(order.id, { amount: 100 })
    expect(payment.success).toBe(true)
    
    // If ANY of these fail, it's hard to know which part broke
  })
})

// ✅ Separate, focused tests
describe('OrderService', () => {
  describe('user creation', () => {
    it('should create user with valid data', async () => {
      const service = new OrderService()
      const user = await service.createUser({ email: 'test@example.com' })
      
      expect(user).toMatchObject({
        id: expect.any(String),
        email: 'test@example.com'
      })
    })
  })
  
  describe('order processing', () => {
    it('should create order for existing user', async () => {
      const service = new OrderService()
      const user = await createTestUser() // Test helper
      
      const order = await service.createOrder(user.id, ['product1'])
      
      expect(order.status).toBe('pending')
      expect(order.userId).toBe(user.id)
    })
  })
})
```

### 6. Slow Test Suite - Ignored Tests

**Problem**: Tests take too long to run, so developers don't run them frequently.

```typescript
// ❌ Slow tests that hit real services
describe('UserAPI', () => {
  it('should create user in database', async () => {
    // Connects to real database - slow!
    const response = await request(realApp)
      .post('/users')
      .send({ email: 'test@example.com' })
    
    expect(response.status).toBe(201)
  })
})

// ✅ Fast tests with proper mocking
describe('UserAPI', () => {
  it('should create user successfully', async () => {
    const mockUserService = {
      create: jest.fn().mockResolvedValue({ id: '123', email: 'test@example.com' })
    }
    
    const app = createTestApp({ userService: mockUserService })
    
    const response = await request(app)
      .post('/users')
      .send({ email: 'test@example.com' })
    
    expect(response.status).toBe(201)
    expect(response.body.email).toBe('test@example.com')
  })
})
```

### 7. Flaky Tests - Unreliable Results

**Problem**: Tests that sometimes pass and sometimes fail without code changes.

```typescript
// ❌ Flaky test with timing dependencies
describe('AsyncProcessor', () => {
  it('should process data asynchronously', async () => {
    const processor = new AsyncProcessor()
    processor.processAsync(data)
    
    // Race condition - might not be done yet!
    setTimeout(() => {
      expect(processor.isComplete()).toBe(true)
    }, 100)
  })
})

// ✅ Reliable test with proper async handling
describe('AsyncProcessor', () => {
  it('should process data asynchronously', async () => {
    const processor = new AsyncProcessor()
    
    const result = await processor.processAsync(data)
    
    expect(result.success).toBe(true)
    expect(processor.isComplete()).toBe(true)
  })
})
```

### Prevention Strategies for 2025

#### 1. Test Quality Checklist
```typescript
// Use this checklist for every test
const testQualityChecklist = {
  naming: 'Does the test name clearly describe the expected behavior?',
  assertion: 'Does the test have meaningful assertions?',
  isolation: 'Does the test work independently of other tests?',
  speed: 'Does the test run quickly (< 100ms for unit tests)?',
  reliability: 'Does the test produce consistent results?',
  maintainability: 'Is the test easy to understand and modify?'
}
```

#### 2. Automated Quality Gates
```typescript
// Custom test linting rules
module.exports = {
  rules: {
    'no-empty-test': 'error',
    'require-assertion': 'error',
    'max-test-length': ['error', { max: 20 }],
    'no-implementation-testing': 'warn'
  }
}
```

#### 3. Regular Test Review
```typescript
// Team practices for test quality
const testReviewPractices = {
  peerReview: 'Every test is reviewed by another team member',
  refactoringTime: 'Dedicate time each sprint to test refactoring',
  flakyTestTracking: 'Track and fix flaky tests immediately',
  performanceMonitoring: 'Monitor test suite performance',
  coverageReview: 'Review coverage reports for quality, not just quantity'
}
```

### Key Takeaways for 2025

1. **Treat Test Code as Production Code**: Apply the same quality standards
2. **Listen to Your Tests**: Difficult tests often indicate design problems
3. **Fast Feedback is Essential**: Slow tests kill the TDD workflow
4. **Focus on Behavior, Not Implementation**: Test what the code does, not how
5. **Maintain Test Suite Health**: Regularly refactor and clean up tests
6. **Use Modern Tools**: Leverage 2025's improved testing frameworks and tools

---

## Conclusion

Test-Driven Development in 2025 continues to evolve with modern tools, frameworks, and practices while maintaining its core principles. The key to successful TDD adoption lies in:

1. **Understanding the fundamentals** while embracing modern tooling
2. **Focusing on behavior** rather than implementation details
3. **Maintaining fast feedback loops** through proper test pyramid implementation
4. **Integrating testing** into every aspect of the development lifecycle
5. **Avoiding common pitfalls** that can derail TDD efforts

By following these comprehensive best practices and leveraging modern tools like Vitest, Playwright, and advanced CI/CD pipelines, development teams can build robust, maintainable software with confidence in 2025 and beyond.

The landscape of TDD continues to mature, with increased emphasis on:
- **Developer experience** through faster, more intuitive tools
- **Quality over quantity** in test coverage and metrics
- **Integration** with modern development workflows and practices
- **Collaboration** between technical and non-technical stakeholders
- **Continuous improvement** of testing strategies and tools

Remember: TDD is not just about testing—it's a design methodology that leads to better software architecture, improved code quality, and more maintainable codebases.