# Test-Driven Development (TDD) Standards

## TDD Methodology & Cycle

**Follow the Red-Green-Refactor cycle consistently.**  
Write failing tests first, implement minimal code to pass, then refactor for quality and design.  

*Why?* Ensures comprehensive test coverage, drives better design decisions, and prevents over-engineering.

**Example:**
```typescript
// 🔴 RED - Write failing test first
describe('UserService', () => {
  it('should create user with valid email and password', async () => {
    const userService = new UserService()
    const userData = {
      email: 'user@example.com',
      password: 'securePassword123'
    }
    
    const user = await userService.createUser(userData)
    
    expect(user.email).toBe('user@example.com')
    expect(user.id).toBeDefined()
    expect(user.password).not.toBe(userData.password) // Should be hashed
  })
})

// 🟢 GREEN - Implement minimal code to pass
class UserService {
  async createUser(userData: { email: string; password: string }): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 10)
    return {
      id: generateId(),
      email: userData.email,
      password: hashedPassword,
      createdAt: new Date()
    }
  }
}

// 🔵 REFACTOR - Improve design and add validation
class UserService {
  constructor(
    private userRepository: IUserRepository,
    private passwordHasher: IPasswordHasher,
    private validator: IUserValidator
  ) {}
  
  async createUser(userData: CreateUserData): Promise<User> {
    await this.validator.validateUserData(userData)
    
    const existingUser = await this.userRepository.findByEmail(userData.email)
    if (existingUser) {
      throw new ConflictError('Email already exists')
    }
    
    const hashedPassword = await this.passwordHasher.hash(userData.password)
    const user = User.create(userData.email, hashedPassword)
    
    return await this.userRepository.save(user)
  }
}
```

**Write tests that describe behavior, not implementation.**  
Focus on what the code should do from the user's perspective rather than how it does it.  

*Why?* Creates more maintainable tests that don't break when implementation changes and better documents expected behavior.

**Example:**
```typescript
// ❌ Testing implementation details
describe('UserService', () => {
  it('should call bcrypt.hash with password and salt rounds', async () => {
    const bcryptSpy = vi.spyOn(bcrypt, 'hash')
    const userService = new UserService()
    
    await userService.createUser({ email: 'test@example.com', password: 'password' })
    
    expect(bcryptSpy).toHaveBeenCalledWith('password', 10)
  })
})

// ✅ Testing behavior and outcomes
describe('UserService', () => {
  it('should create user with securely hashed password', async () => {
    const userService = new UserService()
    const userData = { email: 'test@example.com', password: 'plainPassword' }
    
    const user = await userService.createUser(userData)
    
    expect(user.password).not.toBe(userData.password)
    expect(user.password).toMatch(/^\$2[aby]\$/) // bcrypt hash pattern
    expect(await bcrypt.compare(userData.password, user.password)).toBe(true)
  })
  
  it('should reject duplicate email addresses', async () => {
    const userService = new UserService()
    const userData = { email: 'duplicate@example.com', password: 'password' }
    
    await userService.createUser(userData)
    
    await expect(userService.createUser(userData))
      .rejects.toThrow('Email already exists')
  })
})
```

## TypeScript & JavaScript TDD

**Use Vitest for modern JavaScript/TypeScript testing.**  
Leverage Vitest's native ESM support, TypeScript integration, and performance benefits for TDD workflows.  

*Why?* Provides faster test execution, better TypeScript support, and native ESM compatibility for modern codebases.

**Example:**
```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    typecheck: {
      tsconfig: './tsconfig.test.json'
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      thresholds: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80
        }
      }
    }
  }
})

// Example TDD test for API service
describe('ApiClient', () => {
  let apiClient: ApiClient
  
  beforeEach(() => {
    apiClient = new ApiClient({ baseUrl: 'https://api.test.com' })
  })
  
  it('should include authorization header when token is provided', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ data: 'test' })
    })
    global.fetch = fetchMock
    
    await apiClient.get('/users', { token: 'auth-token' })
    
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.test.com/users',
      expect.objectContaining({
        headers: expect.objectContaining({
          'Authorization': 'Bearer auth-token'
        })
      })
    )
  })
  
  it('should retry failed requests with exponential backoff', async () => {
    const fetchMock = vi.fn()
      .mockRejectedValueOnce(new Error('Network error'))
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ data: 'success' }) })
    
    global.fetch = fetchMock
    
    const result = await apiClient.get('/users', { retries: 2 })
    
    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(result).toEqual({ data: 'success' })
  })
})
```

## Vue.js Component TDD

**Test Vue components through user interactions.**  
Write tests that simulate how users interact with components rather than testing internal component state.  

*Why?* Creates more realistic tests that catch actual bugs and don't break when component implementation changes.

**Example:**
```typescript
// TDD for Vue component
describe('UserRegistrationForm', () => {
  it('should submit valid user data when form is filled correctly', async () => {
    const onSubmit = vi.fn()
    const { getByLabelText, getByRole } = render(UserRegistrationForm, {
      props: { onSubmit }
    })
    
    // User fills out form
    await fireEvent.update(getByLabelText('Email'), 'user@example.com')
    await fireEvent.update(getByLabelText('Password'), 'securePassword123')
    await fireEvent.update(getByLabelText('Confirm Password'), 'securePassword123')
    
    // User submits form
    await fireEvent.click(getByRole('button', { name: 'Register' }))
    
    expect(onSubmit).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'securePassword123'
    })
  })
  
  it('should display validation errors for invalid email', async () => {
    const { getByLabelText, getByText, queryByText } = render(UserRegistrationForm)
    
    await fireEvent.update(getByLabelText('Email'), 'invalid-email')
    await fireEvent.blur(getByLabelText('Email'))
    
    expect(getByText('Please enter a valid email address')).toBeInTheDocument()
    expect(queryByText('Register')).toBeDisabled()
  })
  
  it('should show loading state during form submission', async () => {
    const slowSubmit = vi.fn(() => new Promise(resolve => setTimeout(resolve, 100)))
    const { getByLabelText, getByRole } = render(UserRegistrationForm, {
      props: { onSubmit: slowSubmit }
    })
    
    await fireEvent.update(getByLabelText('Email'), 'user@example.com')
    await fireEvent.update(getByLabelText('Password'), 'password123')
    await fireEvent.click(getByRole('button', { name: 'Register' }))
    
    expect(getByRole('button', { name: 'Registering...' })).toBeDisabled()
    expect(getByTestId('loading-spinner')).toBeInTheDocument()
  })
})
```

**Test Vue composables with proper lifecycle simulation.**  
Create focused tests for composables that handle Vue's reactivity and lifecycle correctly.  

*Why?* Ensures composables work correctly in real Vue component contexts and handle reactivity properly.

**Example:**
```typescript
// TDD for Vue composable
describe('useUserManagement', () => {
  function renderComposable<T>(composable: () => T): T {
    let result: T
    const TestComponent = defineComponent({
      setup() {
        result = composable()
        return () => h('div')
      }
    })
    
    render(TestComponent)
    return result!
  }
  
  it('should load users on mount and update loading state', async () => {
    const mockApi = {
      getUsers: vi.fn().mockResolvedValue([
        { id: '1', name: 'John' },
        { id: '2', name: 'Jane' }
      ])
    }
    
    const { users, loading, loadUsers } = renderComposable(() => 
      useUserManagement(mockApi)
    )
    
    expect(loading.value).toBe(false)
    expect(users.value).toEqual([])
    
    const loadPromise = loadUsers()
    expect(loading.value).toBe(true)
    
    await loadPromise
    expect(loading.value).toBe(false)
    expect(users.value).toHaveLength(2)
    expect(users.value[0].name).toBe('John')
  })
  
  it('should handle errors gracefully and set error state', async () => {
    const mockApi = {
      getUsers: vi.fn().mockRejectedValue(new Error('API Error'))
    }
    
    const { users, error, loading, loadUsers } = renderComposable(() => 
      useUserManagement(mockApi)
    )
    
    await loadUsers()
    
    expect(loading.value).toBe(false)
    expect(users.value).toEqual([])
    expect(error.value).toBe('Failed to load users')
  })
})
```

## Node.js API TDD

**Test API endpoints through HTTP requests.**  
Write tests that make actual HTTP requests to verify complete request/response cycles.  

*Why?* Tests the entire API stack including routing, middleware, validation, and response formatting.

**Example:**
```typescript
// TDD for Express/Fastify API
describe('User API', () => {
  let app: FastifyInstance
  
  beforeEach(async () => {
    app = await createTestApp() // Factory function for test app
    await app.ready()
  })
  
  afterEach(async () => {
    await app.close()
  })
  
  describe('POST /api/users', () => {
    it('should create user with valid data and return 201', async () => {
      const userData = {
        email: 'newuser@example.com',
        password: 'securePassword123',
        name: 'John Doe'
      }
      
      const response = await app.inject({
        method: 'POST',
        url: '/api/users',
        payload: userData
      })
      
      expect(response.statusCode).toBe(201)
      
      const user = response.json()
      expect(user.email).toBe(userData.email)
      expect(user.name).toBe(userData.name)
      expect(user.id).toBeDefined()
      expect(user.password).toBeUndefined() // Should not return password
      expect(user.createdAt).toBeDefined()
    })
    
    it('should return 400 for invalid email format', async () => {
      const invalidData = {
        email: 'invalid-email',
        password: 'password123',
        name: 'John Doe'
      }
      
      const response = await app.inject({
        method: 'POST',
        url: '/api/users',
        payload: invalidData
      })
      
      expect(response.statusCode).toBe(400)
      
      const error = response.json()
      expect(error.message).toContain('Invalid email format')
      expect(error.field).toBe('email')
    })
    
    it('should return 409 for duplicate email', async () => {
      const userData = {
        email: 'duplicate@example.com',
        password: 'password123',
        name: 'John Doe'
      }
      
      // Create first user
      await app.inject({
        method: 'POST',
        url: '/api/users',
        payload: userData
      })
      
      // Attempt to create duplicate
      const response = await app.inject({
        method: 'POST',
        url: '/api/users',
        payload: userData
      })
      
      expect(response.statusCode).toBe(409)
      expect(response.json().message).toContain('Email already exists')
    })
  })
})
```

## Test Pyramid Strategy

**Maintain 70% unit tests, 20% integration tests, 10% end-to-end tests.**  
Structure your test suite with the optimal balance for fast feedback and comprehensive coverage.  

*Why?* Provides fast feedback from unit tests while ensuring integration points and user workflows are tested.

**Example:**
```typescript
// Unit tests (70%) - Fast, isolated, numerous
describe('UserValidator', () => {
  it('should validate email format correctly', () => {
    const validator = new UserValidator()
    
    expect(validator.isValidEmail('user@example.com')).toBe(true)
    expect(validator.isValidEmail('invalid-email')).toBe(false)
    expect(validator.isValidEmail('user@')).toBe(false)
  })
  
  it('should validate password strength', () => {
    const validator = new UserValidator()
    
    expect(validator.isStrongPassword('weakpass')).toBe(false)
    expect(validator.isStrongPassword('StrongPass123!')).toBe(true)
  })
})

// Integration tests (20%) - Test component interactions
describe('User Registration Integration', () => {
  it('should complete full user registration flow', async () => {
    const userService = new UserService(
      new UserRepository(testDb),
      new EmailService(mockEmailProvider),
      new UserValidator()
    )
    
    const userData = {
      email: 'integration@example.com',
      password: 'TestPassword123!',
      name: 'Integration User'
    }
    
    const user = await userService.registerUser(userData)
    
    // Verify user is saved to database
    const savedUser = await testDb.users.findOne({ email: userData.email })
    expect(savedUser).toBeDefined()
    
    // Verify welcome email was sent
    expect(mockEmailProvider.sentEmails).toHaveLength(1)
    expect(mockEmailProvider.sentEmails[0].to).toBe(userData.email)
  })
})

// E2E tests (10%) - Test complete user workflows
describe('User Registration E2E', () => {
  it('should allow new user to register and login', async () => {
    const page = await browser.newPage()
    
    // Navigate to registration page
    await page.goto('/register')
    
    // Fill registration form
    await page.fill('[data-testid="email-input"]', 'e2e@example.com')
    await page.fill('[data-testid="password-input"]', 'TestPassword123!')
    await page.fill('[data-testid="name-input"]', 'E2E User')
    
    // Submit form
    await page.click('[data-testid="register-button"]')
    
    // Verify redirect to dashboard
    await page.waitForURL('/dashboard')
    expect(await page.textContent('h1')).toContain('Welcome, E2E User')
    
    // Verify user can logout and login again
    await page.click('[data-testid="logout-button"]')
    await page.goto('/login')
    await page.fill('[data-testid="email-input"]', 'e2e@example.com')
    await page.fill('[data-testid="password-input"]', 'TestPassword123!')
    await page.click('[data-testid="login-button"]')
    
    await page.waitForURL('/dashboard')
    expect(await page.textContent('h1')).toContain('Welcome, E2E User')
  })
})
```

## Mocking & Test Doubles

**Use mocks only for external dependencies.**  
Mock external services, APIs, and infrastructure while using real objects for business logic.  

*Why?* Maintains test reliability while ensuring business logic integration is properly tested.

**Example:**
```typescript
// ✅ Mock external dependencies
describe('UserService', () => {
  let userService: UserService
  let mockEmailService: MockInstance
  let mockUserRepository: MockInstance
  
  beforeEach(() => {
    mockEmailService = {
      sendWelcomeEmail: vi.fn().mockResolvedValue(undefined),
      sendPasswordResetEmail: vi.fn().mockResolvedValue(undefined)
    }
    
    mockUserRepository = {
      save: vi.fn().mockImplementation(user => Promise.resolve({ ...user, id: 'generated-id' })),
      findByEmail: vi.fn().mockResolvedValue(null),
      findById: vi.fn().mockResolvedValue(null)
    }
    
    userService = new UserService(mockUserRepository, mockEmailService)
  })
  
  it('should save user and send welcome email', async () => {
    const userData = { email: 'user@example.com', password: 'password123' }
    
    const user = await userService.registerUser(userData)
    
    expect(mockUserRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        email: userData.email,
        password: expect.not.stringMatching(userData.password) // Should be hashed
      })
    )
    
    expect(mockEmailService.sendWelcomeEmail).toHaveBeenCalledWith(user.email)
  })
})

// ✅ Use MSW for HTTP API mocking
import { setupServer } from 'msw/node'
import { rest } from 'msw'

const server = setupServer(
  rest.get('/api/users/:id', (req, res, ctx) => {
    const { id } = req.params
    return res(
      ctx.json({
        id,
        name: 'John Doe',
        email: 'john@example.com'
      })
    )
  }),
  
  rest.post('/api/users', async (req, res, ctx) => {
    const userData = await req.json()
    
    if (!userData.email) {
      return res(
        ctx.status(400),
        ctx.json({ error: 'Email is required' })
      )
    }
    
    return res(
      ctx.status(201),
      ctx.json({
        id: 'generated-id',
        ...userData,
        createdAt: new Date().toISOString()
      })
    )
  })
)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

## BDD Integration

**Write tests in Given-When-Then format for complex scenarios.**  
Use BDD style for integration and E2E tests to improve readability and stakeholder communication.  

*Why?* Makes tests more readable for non-technical stakeholders and clearly documents business requirements.

**Example:**
```typescript
// BDD-style integration test
describe('User Account Management', () => {
  describe('Password Reset Flow', () => {
    it('should allow user to reset password with valid token', async () => {
      // Given: A user exists with a valid reset token
      const user = await createTestUser({
        email: 'user@example.com',
        password: 'oldPassword123'
      })
      
      const resetToken = await passwordResetService.generateResetToken(user.email)
      
      // When: User submits new password with valid token
      const newPassword = 'newSecurePassword456!'
      const result = await passwordResetService.resetPassword(resetToken, newPassword)
      
      // Then: Password should be updated and user can login with new password
      expect(result.success).toBe(true)
      
      const loginResult = await authService.login(user.email, newPassword)
      expect(loginResult.success).toBe(true)
      
      // And: Old password should no longer work
      const oldLoginResult = await authService.login(user.email, 'oldPassword123')
      expect(oldLoginResult.success).toBe(false)
    })
    
    it('should reject expired reset tokens', async () => {
      // Given: A user with an expired reset token
      const user = await createTestUser({ email: 'user@example.com' })
      const expiredToken = await createExpiredResetToken(user.email)
      
      // When: User attempts to reset password with expired token
      const resetAttempt = passwordResetService.resetPassword(expiredToken, 'newPassword123')
      
      // Then: Reset should be rejected
      await expect(resetAttempt).rejects.toThrow('Reset token has expired')
    })
  })
})

// BDD-style E2E test with Playwright
describe('E2E: Online Shopping', () => {
  test('Customer can complete purchase journey', async ({ page }) => {
    // Given: Customer is on the product page
    await page.goto('/products/laptop-pro')
    
    // When: Customer adds product to cart
    await page.click('[data-testid="add-to-cart"]')
    await expect(page.locator('[data-testid="cart-badge"]')).toContainText('1')
    
    // And: Proceeds to checkout
    await page.click('[data-testid="cart-icon"]')
    await page.click('[data-testid="checkout-button"]')
    
    // And: Fills in shipping information
    await page.fill('[data-testid="shipping-name"]', 'John Doe')
    await page.fill('[data-testid="shipping-address"]', '123 Main St')
    await page.fill('[data-testid="shipping-city"]', 'Anytown')
    await page.fill('[data-testid="shipping-zip"]', '12345')
    
    // And: Provides payment information
    await page.fill('[data-testid="card-number"]', '4111111111111111')
    await page.fill('[data-testid="card-expiry"]', '12/25')
    await page.fill('[data-testid="card-cvc"]', '123')
    
    // And: Completes the purchase
    await page.click('[data-testid="place-order-button"]')
    
    // Then: Order confirmation should be displayed
    await expect(page.locator('[data-testid="order-confirmation"]')).toBeVisible()
    await expect(page.locator('[data-testid="order-number"]')).toContainText(/ORD-\d+/)
    
    // And: Confirmation email should be sent
    const emails = await getTestEmails()
    const confirmationEmail = emails.find(email => 
      email.to === 'john.doe@example.com' && 
      email.subject.includes('Order Confirmation')
    )
    expect(confirmationEmail).toBeDefined()
  })
})
```

## TDD Best Practices & Anti-patterns

**Avoid the "Liar" anti-pattern.**  
Ensure tests actually verify the behavior they claim to test and don't pass for the wrong reasons.  

*Why?* Prevents false confidence in test coverage and ensures tests catch real bugs.

**Example:**
```typescript
// ❌ The Liar - test passes but doesn't verify the right thing
describe('UserService', () => {
  it('should hash password before saving', async () => {
    const userService = new UserService()
    const userData = { email: 'user@example.com', password: 'plaintext' }
    
    const user = await userService.createUser(userData)
    
    // This test is a liar - it doesn't actually verify password was hashed
    expect(user).toBeDefined()
    expect(user.email).toBe(userData.email)
  })
})

// ✅ Honest test that verifies password hashing
describe('UserService', () => {
  it('should hash password before saving', async () => {
    const userService = new UserService()
    const userData = { email: 'user@example.com', password: 'plaintext' }
    
    const user = await userService.createUser(userData)
    
    // Actually verify the password was hashed
    expect(user.password).not.toBe(userData.password)
    expect(user.password).toMatch(/^\$2[aby]\$/) // bcrypt hash pattern
    
    // Verify original password can be verified against hash
    const isValid = await bcrypt.compare(userData.password, user.password)
    expect(isValid).toBe(true)
  })
})

// ❌ Excessive setup makes test fragile and hard to understand
describe('OrderProcessing', () => {
  it('should calculate order total correctly', async () => {
    // 50+ lines of complex setup...
    const mockUser = createComplexMockUser()
    const mockProducts = createMockProductCatalog()
    const mockInventory = setupInventorySystem()
    const mockPricing = configurePricingRules()
    const mockTaxService = setupTaxCalculation()
    const mockShipping = configureShippingOptions()
    
    const orderService = new OrderService(
      mockInventory, mockPricing, mockTaxService, mockShipping
    )
    
    // Actual test is lost in the noise
    const total = await orderService.calculateTotal(mockUser, mockProducts)
    expect(total).toBe(199.99)
  })
})

// ✅ Focused test with minimal setup
describe('OrderService', () => {
  it('should calculate total including tax and shipping', async () => {
    const orderService = new OrderService()
    const order = {
      items: [
        { price: 100, quantity: 2 }, // $200
        { price: 50, quantity: 1 }   // $50
      ],
      taxRate: 0.08,    // 8% tax = $20
      shipping: 9.99    // shipping = $9.99
    }
    
    const total = await orderService.calculateTotal(order)
    
    expect(total).toBe(279.99) // $250 + $20 tax + $9.99 shipping
  })
})
```