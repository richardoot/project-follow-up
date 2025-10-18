# Programming Principles & Best Practices

## SOLID Principles in TypeScript

**Apply Single Responsibility Principle (SRP) to classes and modules.**  
Each class or module should have only one reason to change and handle a single responsibility.  

*Why?* Reduces coupling, improves maintainability, and makes code easier to test and understand.

**Example:**
```typescript
// ❌ Violates SRP - handles multiple responsibilities
class User {
  constructor(private name: string, private email: string) {}
  
  saveToDatabase() { /* database logic */ }
  sendEmail() { /* email logic */ }
  validateData() { /* validation logic */ }
}

// ✅ Follows SRP - each class has single responsibility
class User {
  constructor(private name: string, private email: string) {}
  
  getName(): string { return this.name }
  getEmail(): string { return this.email }
}

class UserRepository {
  save(user: User): Promise<void> { /* database logic */ }
}

class EmailService {
  sendWelcomeEmail(user: User): Promise<void> { /* email logic */ }
}

class UserValidator {
  validate(userData: UserData): ValidationResult { /* validation logic */ }
}
```

**Use Dependency Inversion Principle for flexible architecture.**  
Depend on abstractions (interfaces) rather than concrete implementations to enable testability and flexibility.  

*Why?* Enables easy testing with mocks, reduces coupling, and allows for implementation changes without affecting dependent code.

**Example:**
```typescript
// Define abstractions
interface IUserRepository {
  findById(id: string): Promise<User | null>
  save(user: User): Promise<void>
}

interface IEmailService {
  sendEmail(to: string, subject: string, body: string): Promise<void>
}

// Business logic depends on abstractions
class UserService {
  constructor(
    private userRepository: IUserRepository,
    private emailService: IEmailService
  ) {}
  
  async registerUser(userData: UserData): Promise<User> {
    const user = new User(userData.name, userData.email)
    await this.userRepository.save(user)
    await this.emailService.sendEmail(
      user.getEmail(),
      'Welcome!',
      'Thank you for registering'
    )
    return user
  }
}

// Concrete implementations
class MongoUserRepository implements IUserRepository {
  async findById(id: string): Promise<User | null> { /* MongoDB implementation */ }
  async save(user: User): Promise<void> { /* MongoDB implementation */ }
}

class SendGridEmailService implements IEmailService {
  async sendEmail(to: string, subject: string, body: string): Promise<void> {
    /* SendGrid implementation */
  }
}
```

## Clean Code Patterns

**Write self-documenting code with meaningful names.**  
Use descriptive names that reveal intent and make code readable without comments.  

*Why?* Improves code maintainability, reduces documentation burden, and makes code reviews more effective.

**Example:**
```typescript
// ❌ Unclear naming
const d = new Date()
const u = users.filter(x => x.a && x.s === 'active')
const calc = (p, t) => p * (1 + t)

// ✅ Self-documenting names
const currentDate = new Date()
const activeAdminUsers = users.filter(user => user.isAdmin && user.status === 'active')
const calculatePriceWithTax = (price: number, taxRate: number): number => 
  price * (1 + taxRate)

// ✅ Use domain-specific language
class OrderProcessor {
  processPayment(order: Order): Promise<PaymentResult> {
    return this.paymentGateway.charge(order.getTotalAmount(), order.getPaymentMethod())
  }
  
  fulfillOrder(order: Order): Promise<void> {
    return this.warehouseService.shipItems(order.getItems(), order.getShippingAddress())
  }
}
```

**Keep functions small and focused on single tasks.**  
Functions should do one thing well and have minimal parameters.  

*Why?* Improves readability, testability, and reusability while reducing cognitive load.

**Example:**
```typescript
// ❌ Function doing too many things
function processUserRegistration(userData: any) {
  // Validation
  if (!userData.email || !userData.password) throw new Error('Missing fields')
  if (userData.password.length < 8) throw new Error('Password too short')
  
  // Hash password
  const hashedPassword = bcrypt.hashSync(userData.password, 10)
  
  // Save to database
  const user = { ...userData, password: hashedPassword, createdAt: new Date() }
  database.users.insert(user)
  
  // Send email
  emailService.send(userData.email, 'Welcome', 'Thanks for joining!')
  
  // Log
  console.log(`User ${userData.email} registered`)
  
  return user
}

// ✅ Broken down into focused functions
async function registerUser(userData: UserRegistrationData): Promise<User> {
  validateUserData(userData)
  const hashedPassword = await hashPassword(userData.password)
  const user = await createUser({ ...userData, password: hashedPassword })
  await sendWelcomeEmail(user.email)
  logUserRegistration(user.email)
  return user
}

function validateUserData(userData: UserRegistrationData): void {
  if (!userData.email || !userData.password) {
    throw new ValidationError('Email and password are required')
  }
  if (userData.password.length < 8) {
    throw new ValidationError('Password must be at least 8 characters')
  }
}

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}
```

## Domain-Driven Design Patterns

**Model business domain with rich domain objects.**  
Create domain entities that encapsulate business logic and maintain invariants.  

*Why?* Keeps business logic centralized, prevents invalid states, and creates a domain model that reflects real business concepts.

**Example:**
```typescript
// Value Objects - immutable objects defined by their values
class Email {
  private constructor(private readonly value: string) {}
  
  static create(email: string): Email {
    if (!this.isValid(email)) {
      throw new Error('Invalid email format')
    }
    return new Email(email.toLowerCase())
  }
  
  private static isValid(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }
  
  getValue(): string {
    return this.value
  }
}

// Entities - objects with identity and lifecycle
class User {
  private constructor(
    private readonly id: UserId,
    private email: Email,
    private profile: UserProfile,
    private status: UserStatus = UserStatus.PENDING
  ) {}
  
  static create(email: string, profile: UserProfile): User {
    return new User(
      UserId.generate(),
      Email.create(email),
      profile
    )
  }
  
  activate(): void {
    if (this.status === UserStatus.BANNED) {
      throw new Error('Cannot activate banned user')
    }
    this.status = UserStatus.ACTIVE
  }
  
  updateEmail(newEmail: string): void {
    this.email = Email.create(newEmail)
  }
  
  isActive(): boolean {
    return this.status === UserStatus.ACTIVE
  }
}

// Aggregates - clusters of domain objects treated as a single unit
class Order {
  private items: OrderItem[] = []
  private status: OrderStatus = OrderStatus.DRAFT
  
  constructor(private readonly id: OrderId, private customerId: CustomerId) {}
  
  addItem(productId: ProductId, quantity: number, price: Money): void {
    if (this.status !== OrderStatus.DRAFT) {
      throw new Error('Cannot modify confirmed order')
    }
    
    const existingItem = this.items.find(item => item.getProductId().equals(productId))
    if (existingItem) {
      existingItem.updateQuantity(existingItem.getQuantity() + quantity)
    } else {
      this.items.push(new OrderItem(productId, quantity, price))
    }
  }
  
  confirm(): void {
    if (this.items.length === 0) {
      throw new Error('Cannot confirm empty order')
    }
    this.status = OrderStatus.CONFIRMED
  }
  
  getTotalAmount(): Money {
    return this.items.reduce(
      (total, item) => total.add(item.getSubtotal()),
      Money.zero()
    )
  }
}
```

## Functional Programming Concepts

**Use pure functions for predictable behavior.**  
Write functions that always return the same output for the same input and have no side effects.  

*Why?* Makes code easier to test, reason about, and debug while enabling optimization and parallelization.

**Example:**
```typescript
// ❌ Impure function - has side effects and external dependencies
let taxRate = 0.1
function calculatePriceWithTax(price: number): number {
  console.log(`Calculating tax for price: ${price}`) // Side effect
  return price * (1 + taxRate) // Depends on external state
}

// ✅ Pure function - no side effects, same input always produces same output
function calculatePriceWithTax(price: number, taxRate: number): number {
  return price * (1 + taxRate)
}

// ✅ Pure functions for data transformation
const users = [
  { name: 'John', age: 30, active: true },
  { name: 'Jane', age: 25, active: false },
  { name: 'Bob', age: 35, active: true }
]

// Pure transformation pipeline
const getActiveUserNames = (users: User[]): string[] =>
  users
    .filter(user => user.active)
    .map(user => user.name)
    .sort()

const activeNames = getActiveUserNames(users)
```

**Implement immutable data patterns.**  
Use immutable data structures to prevent accidental mutations and enable safer concurrent programming.  

*Why?* Prevents bugs from unexpected mutations, makes code more predictable, and enables performance optimizations.

**Example:**
```typescript
// ❌ Mutable approach - can cause bugs
function updateUserProfile(user: User, updates: Partial<UserProfile>): User {
  user.profile = { ...user.profile, ...updates } // Mutates original object
  return user
}

// ✅ Immutable approach - returns new object
function updateUserProfile(user: User, updates: Partial<UserProfile>): User {
  return {
    ...user,
    profile: {
      ...user.profile,
      ...updates
    },
    updatedAt: new Date()
  }
}

// ✅ Using Immer for complex immutable updates
import { produce } from 'immer'

function addItemToCart(cart: ShoppingCart, item: CartItem): ShoppingCart {
  return produce(cart, draft => {
    const existingItem = draft.items.find(i => i.productId === item.productId)
    if (existingItem) {
      existingItem.quantity += item.quantity
    } else {
      draft.items.push(item)
    }
    draft.totalAmount = calculateTotal(draft.items)
  })
}
```

## Composition Over Inheritance

**Favor composition to build flexible object relationships.**  
Use composition patterns instead of complex inheritance hierarchies for better flexibility and maintainability.  

*Why?* Avoids the fragile base class problem, enables multiple capabilities, and provides more flexible runtime behavior.

**Example:**
```typescript
// ❌ Inheritance approach - rigid and hard to extend
class Animal {
  move() { console.log('Moving...') }
}

class Bird extends Animal {
  fly() { console.log('Flying...') }
}

class Penguin extends Bird {
  fly() { throw new Error('Penguins cannot fly!') } // Violates LSP
}

// ✅ Composition approach - flexible and extensible
interface MovementCapability {
  move(): void
}

interface FlightCapability {
  fly(): void
}

interface SwimmingCapability {
  swim(): void
}

class WalkingMovement implements MovementCapability {
  move(): void {
    console.log('Walking...')
  }
}

class FlyingMovement implements MovementCapability {
  move(): void {
    console.log('Flying...')
  }
}

class SwimmingMovement implements MovementCapability {
  move(): void {
    console.log('Swimming...')
  }
}

class Animal {
  constructor(private movementCapability: MovementCapability) {}
  
  move(): void {
    this.movementCapability.move()
  }
}

// Flexible composition
const eagle = new Animal(new FlyingMovement())
const penguin = new Animal(new SwimmingMovement())
const dog = new Animal(new WalkingMovement())

// Multiple capabilities with mixins
class Bird {
  constructor(
    private movement: MovementCapability,
    private flight?: FlightCapability
  ) {}
  
  move(): void {
    this.movement.move()
  }
  
  fly(): void {
    if (!this.flight) {
      throw new Error('This bird cannot fly')
    }
    this.flight.fly()
  }
}
```

## Error Handling & Resilience

**Implement proper error boundaries and recovery strategies.**  
Handle errors gracefully with appropriate recovery mechanisms and user-friendly messages.  

*Why?* Improves user experience, prevents system crashes, and provides better debugging information.

**Example:**
```typescript
// Custom error types for specific handling
class ValidationError extends Error {
  constructor(message: string, public field: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

class NotFoundError extends Error {
  constructor(resource: string, id: string) {
    super(`${resource} with id ${id} not found`)
    this.name = 'NotFoundError'
  }
}

// Result pattern for functional error handling
type Result<T, E = Error> = 
  | { success: true; data: T }
  | { success: false; error: E }

async function findUser(id: string): Promise<Result<User, NotFoundError>> {
  try {
    const user = await userRepository.findById(id)
    if (!user) {
      return { success: false, error: new NotFoundError('User', id) }
    }
    return { success: true, data: user }
  } catch (error) {
    return { success: false, error: error as NotFoundError }
  }
}

// Circuit breaker pattern for external services
class CircuitBreaker {
  private failures = 0
  private lastFailureTime?: number
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED'
  
  constructor(
    private threshold: number = 5,
    private timeout: number = 60000
  ) {}
  
  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() - (this.lastFailureTime || 0) > this.timeout) {
        this.state = 'HALF_OPEN'
      } else {
        throw new Error('Circuit breaker is OPEN')
      }
    }
    
    try {
      const result = await operation()
      this.onSuccess()
      return result
    } catch (error) {
      this.onFailure()
      throw error
    }
  }
  
  private onSuccess(): void {
    this.failures = 0
    this.state = 'CLOSED'
  }
  
  private onFailure(): void {
    this.failures++
    this.lastFailureTime = Date.now()
    
    if (this.failures >= this.threshold) {
      this.state = 'OPEN'
    }
  }
}
```

## Performance Optimization Principles

**Implement efficient algorithms and data structures.**  
Choose appropriate algorithms and data structures based on performance characteristics and usage patterns.  

*Why?* Prevents performance bottlenecks and ensures scalability as the application grows.

**Example:**
```typescript
// ❌ Inefficient lookup - O(n) time complexity
function findUserByEmail(users: User[], email: string): User | undefined {
  return users.find(user => user.email === email)
}

// ✅ Efficient lookup with Map - O(1) time complexity
class UserIndex {
  private emailIndex = new Map<string, User>()
  
  addUser(user: User): void {
    this.emailIndex.set(user.email, user)
  }
  
  findByEmail(email: string): User | undefined {
    return this.emailIndex.get(email)
  }
}

// ✅ Memory-efficient pagination
class UserRepository {
  async findUsers(
    page: number = 1, 
    limit: number = 20
  ): Promise<{ users: User[]; total: number }> {
    const offset = (page - 1) * limit
    
    const [users, total] = await Promise.all([
      this.db.query(
        'SELECT * FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
        [limit, offset]
      ),
      this.db.query('SELECT COUNT(*) as count FROM users')
    ])
    
    return { users, total: total[0].count }
  }
}

// ✅ Efficient caching strategy
class CachedUserService {
  private cache = new Map<string, { user: User; expiry: number }>()
  private readonly TTL = 5 * 60 * 1000 // 5 minutes
  
  async getUser(id: string): Promise<User> {
    const cached = this.cache.get(id)
    if (cached && cached.expiry > Date.now()) {
      return cached.user
    }
    
    const user = await this.userRepository.findById(id)
    this.cache.set(id, {
      user,
      expiry: Date.now() + this.TTL
    })
    
    return user
  }
  
  invalidateUser(id: string): void {
    this.cache.delete(id)
  }
}
```