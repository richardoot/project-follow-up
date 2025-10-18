# Modern Programming Principles for 2025
## A Comprehensive Guide for JavaScript/TypeScript Development

Based on current industry trends and best practices research for 2024-2025, this guide provides actionable guidelines with code examples for modern web development.

---

## 1. SOLID Principles in TypeScript/JavaScript

The SOLID principles remain highly relevant in 2024-2025, with modern JavaScript and TypeScript development emphasizing clean code, maintainability, and robust architecture patterns.

### Single Responsibility Principle (SRP)
Each module or function should only be responsible for one task.

**❌ Bad Example:**
```typescript
class UserManager {
  createUser(userData: any) {
    // Validation logic
    if (!userData.email || !userData.password) {
      throw new Error('Invalid data');
    }
    
    // Creation logic
    const user = new User(userData);
    
    // Email logic
    this.sendWelcomeEmail(userData.email);
    
    return user;
  }
  
  sendWelcomeEmail(email: string) {
    // Email sending logic
  }
}
```

**✅ Good Example:**
```typescript
class UserValidator {
  validate(userData: any): boolean {
    return userData.email && userData.password;
  }
}

class UserCreator {
  constructor(private validator: UserValidator) {}
  
  create(userData: any): User {
    if (!this.validator.validate(userData)) {
      throw new Error('Invalid data');
    }
    return new User(userData);
  }
}

class EmailService {
  sendWelcomeEmail(email: string): void {
    // Email sending logic
  }
}
```

### Open/Closed Principle (OCP)
Open for extension, closed for modification.

```typescript
interface PaymentProcessor {
  process(amount: number): Promise<boolean>;
}

class CreditCardProcessor implements PaymentProcessor {
  async process(amount: number): Promise<boolean> {
    // Credit card processing logic
    return true;
  }
}

class PayPalProcessor implements PaymentProcessor {
  async process(amount: number): Promise<boolean> {
    // PayPal processing logic
    return true;
  }
}

class PaymentService {
  constructor(private processor: PaymentProcessor) {}
  
  async processPayment(amount: number): Promise<boolean> {
    return this.processor.process(amount);
  }
}
```

### Liskov Substitution Principle (LSP)
Subtypes must be substitutable for their base types.

```typescript
abstract class Bird {
  abstract move(): void;
}

class FlyingBird extends Bird {
  move(): void {
    this.fly();
  }
  
  private fly(): void {
    console.log('Flying through the air');
  }
}

class SwimmingBird extends Bird {
  move(): void {
    this.swim();
  }
  
  private swim(): void {
    console.log('Swimming in water');
  }
}
```

### Interface Segregation Principle (ISP)
Clients should not depend on interfaces they don't use.

```typescript
// ❌ Fat interface
interface Worker {
  work(): void;
  eat(): void;
  sleep(): void;
}

// ✅ Segregated interfaces
interface Workable {
  work(): void;
}

interface Eater {
  eat(): void;
}

interface Sleeper {
  sleep(): void;
}

class Human implements Workable, Eater, Sleeper {
  work(): void { /* implementation */ }
  eat(): void { /* implementation */ }
  sleep(): void { /* implementation */ }
}

class Robot implements Workable {
  work(): void { /* implementation */ }
}
```

### Dependency Inversion Principle (DIP)
Depend on abstractions, not concretions.

```typescript
interface Database {
  save(data: any): Promise<void>;
  find(id: string): Promise<any>;
}

class UserService {
  constructor(private database: Database) {}
  
  async createUser(userData: any): Promise<void> {
    await this.database.save(userData);
  }
}

class MongoDatabase implements Database {
  async save(data: any): Promise<void> {
    // MongoDB implementation
  }
  
  async find(id: string): Promise<any> {
    // MongoDB implementation
  }
}
```

---

## 2. Clean Code Patterns for Node.js and Vue.js

### Node.js Clean Code Patterns (2025)

#### Use ES Modules
In 2025, ES Modules are the default. Use `.mjs` extensions or set `"type": "module"` in package.json.

```javascript
// package.json
{
  "type": "module"
}

// user.service.js
export class UserService {
  async getUser(id) {
    return await this.database.findById(id);
  }
}

// main.js
import { UserService } from './user.service.js';
```

#### Async/Await over Callbacks
```javascript
// ❌ Callback hell
function getUserData(userId, callback) {
  getUser(userId, (err, user) => {
    if (err) return callback(err);
    
    getUserPosts(userId, (err, posts) => {
      if (err) return callback(err);
      
      callback(null, { user, posts });
    });
  });
}

// ✅ Clean async/await
async function getUserData(userId) {
  try {
    const user = await getUser(userId);
    const posts = await getUserPosts(userId);
    return { user, posts };
  } catch (error) {
    throw error;
  }
}
```

#### 3-Tier Architecture
```
src/
├── controllers/     # HTTP layer
├── services/        # Business logic
├── repositories/    # Data access
└── models/          # Data structures
```

```javascript
// controllers/user.controller.js
export class UserController {
  constructor(userService) {
    this.userService = userService;
  }
  
  async createUser(req, res) {
    try {
      const user = await this.userService.create(req.body);
      res.status(201).json(user);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}

// services/user.service.js
export class UserService {
  constructor(userRepository, emailService) {
    this.userRepository = userRepository;
    this.emailService = emailService;
  }
  
  async create(userData) {
    const user = await this.userRepository.create(userData);
    await this.emailService.sendWelcome(user.email);
    return user;
  }
}
```

### Vue.js Clean Code Patterns (2025)

#### Composition API with TypeScript
```vue
<template>
  <div>
    <UserList 
      :users="users" 
      :loading="loading"
      @user-selected="handleUserSelection"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useUserStore } from '@/stores/user';
import type { User } from '@/types/user';

const userStore = useUserStore();
const users = ref<User[]>([]);
const loading = ref(false);

const fetchUsers = async (): Promise<void> => {
  loading.value = true;
  try {
    users.value = await userStore.fetchUsers();
  } catch (error) {
    console.error('Failed to fetch users:', error);
  } finally {
    loading.value = false;
  }
};

const handleUserSelection = (user: User): void => {
  userStore.setSelectedUser(user);
};

onMounted(fetchUsers);
</script>
```

#### Reusable Composables
```typescript
// composables/useApi.ts
import { ref, type Ref } from 'vue';

export function useApi<T>() {
  const data: Ref<T | null> = ref(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  
  const execute = async (apiCall: () => Promise<T>): Promise<void> => {
    loading.value = true;
    error.value = null;
    
    try {
      data.value = await apiCall();
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unknown error';
    } finally {
      loading.value = false;
    }
  };
  
  return { data, loading, error, execute };
}

// Usage in component
const { data: users, loading, error, execute } = useApi<User[]>();

onMounted(() => {
  execute(() => userService.getUsers());
});
```

---

## 3. Domain-Driven Design Basics

DDD focuses on a system's main problems and primary goals, addressing complexities with clarity. It enables us to translate complex problem domains into rich, expressive and evolving software.

### Core Building Blocks

#### Entities
```typescript
export class User {
  constructor(
    private readonly id: UserId,
    private email: Email,
    private profile: UserProfile
  ) {}
  
  getId(): UserId {
    return this.id;
  }
  
  changeEmail(newEmail: Email): void {
    if (!newEmail.isValid()) {
      throw new Error('Invalid email address');
    }
    this.email = newEmail;
  }
  
  updateProfile(profile: UserProfile): void {
    this.profile = profile;
  }
}
```

#### Value Objects
```typescript
export class Email {
  constructor(private readonly value: string) {
    if (!this.isValid()) {
      throw new Error('Invalid email format');
    }
  }
  
  isValid(): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(this.value);
  }
  
  getValue(): string {
    return this.value;
  }
  
  equals(other: Email): boolean {
    return this.value === other.value;
  }
}

export class UserId {
  constructor(private readonly value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error('UserId cannot be empty');
    }
  }
  
  getValue(): string {
    return this.value;
  }
}
```

#### Aggregates
```typescript
export class Order {
  private readonly orderItems: OrderItem[] = [];
  
  constructor(
    private readonly id: OrderId,
    private customerId: CustomerId,
    private status: OrderStatus = OrderStatus.PENDING
  ) {}
  
  addItem(product: Product, quantity: number): void {
    if (this.status !== OrderStatus.PENDING) {
      throw new Error('Cannot modify confirmed order');
    }
    
    const orderItem = new OrderItem(product, quantity);
    this.orderItems.push(orderItem);
  }
  
  confirm(): void {
    if (this.orderItems.length === 0) {
      throw new Error('Cannot confirm empty order');
    }
    this.status = OrderStatus.CONFIRMED;
  }
  
  getTotalAmount(): Money {
    return this.orderItems.reduce(
      (total, item) => total.add(item.getSubtotal()),
      Money.ZERO
    );
  }
}
```

#### Domain Services
```typescript
export class OrderService {
  constructor(
    private orderRepository: OrderRepository,
    private inventoryService: InventoryService,
    private paymentService: PaymentService
  ) {}
  
  async processOrder(order: Order): Promise<void> {
    // Check inventory
    for (const item of order.getItems()) {
      const available = await this.inventoryService.checkAvailability(
        item.getProduct().getId()
      );
      
      if (!available) {
        throw new Error(`Product ${item.getProduct().getName()} not available`);
      }
    }
    
    // Process payment
    const payment = await this.paymentService.process(order.getTotalAmount());
    
    if (payment.isSuccessful()) {
      order.confirm();
      await this.orderRepository.save(order);
    }
  }
}
```

---

## 4. Functional Programming in JS/TS

Functional programming patterns help write cleaner, more predictable code by embracing immutability and pure functions.

### Pure Functions
```typescript
// ❌ Impure function
let tax = 0.1;
function calculatePrice(price: number): number {
  return price + (price * tax); // Depends on external variable
}

// ✅ Pure function
function calculatePrice(price: number, taxRate: number): number {
  return price + (price * taxRate);
}
```

### Immutability
```typescript
// ❌ Mutating arrays
function addItem(items: string[], newItem: string): string[] {
  items.push(newItem); // Mutates original array
  return items;
}

// ✅ Immutable approach
function addItem(items: string[], newItem: string): string[] {
  return [...items, newItem];
}

// ✅ Using Immutable.js or similar
import { List } from 'immutable';

function addItem(items: List<string>, newItem: string): List<string> {
  return items.push(newItem);
}
```

### Higher-Order Functions
```typescript
// Function composition
const pipe = <T>(...fns: Array<(arg: T) => T>) => (value: T): T =>
  fns.reduce((acc, fn) => fn(acc), value);

const users = [
  { name: 'Alice', age: 25, active: true },
  { name: 'Bob', age: 30, active: false },
  { name: 'Charlie', age: 35, active: true }
];

const processUsers = pipe(
  (users: User[]) => users.filter(user => user.active),
  (users: User[]) => users.map(user => ({ ...user, age: user.age + 1 })),
  (users: User[]) => users.sort((a, b) => a.name.localeCompare(b.name))
);

const result = processUsers(users);
```

### Functional Error Handling
```typescript
// Either monad for error handling
abstract class Either<L, R> {
  abstract isLeft(): boolean;
  abstract isRight(): boolean;
  abstract map<T>(fn: (value: R) => T): Either<L, T>;
  abstract flatMap<T>(fn: (value: R) => Either<L, T>): Either<L, T>;
}

class Left<L, R> extends Either<L, R> {
  constructor(private value: L) {
    super();
  }
  
  isLeft(): boolean { return true; }
  isRight(): boolean { return false; }
  
  map<T>(): Either<L, T> {
    return new Left<L, T>(this.value);
  }
  
  flatMap<T>(): Either<L, T> {
    return new Left<L, T>(this.value);
  }
}

class Right<L, R> extends Either<L, R> {
  constructor(private value: R) {
    super();
  }
  
  isLeft(): boolean { return false; }
  isRight(): boolean { return true; }
  
  map<T>(fn: (value: R) => T): Either<L, T> {
    return new Right<L, T>(fn(this.value));
  }
  
  flatMap<T>(fn: (value: R) => Either<L, T>): Either<L, T> {
    return fn(this.value);
  }
}

// Usage
function validateEmail(email: string): Either<string, string> {
  return email.includes('@') 
    ? new Right(email)
    : new Left('Invalid email format');
}

function validateUser(userData: any): Either<string, User> {
  return validateEmail(userData.email)
    .map(email => new User(email, userData.name));
}
```

---

## 5. Composition Over Inheritance

Favor composition to achieve greater flexibility and reuse. It allows changing behavior at runtime and promotes loose coupling.

### Problem with Inheritance
```typescript
// ❌ Rigid inheritance hierarchy
class Animal {
  move(): void {
    console.log('Moving...');
  }
}

class Bird extends Animal {
  fly(): void {
    console.log('Flying...');
  }
}

class Penguin extends Bird {
  fly(): void {
    throw new Error('Penguins cannot fly!'); // Violation of LSP
  }
}
```

### Solution with Composition
```typescript
// ✅ Composition-based approach
interface MoveBehavior {
  move(): void;
}

interface SoundBehavior {
  makeSound(): void;
}

class FlyBehavior implements MoveBehavior {
  move(): void {
    console.log('Flying through the air');
  }
}

class SwimBehavior implements MoveBehavior {
  move(): void {
    console.log('Swimming in water');
  }
}

class WalkBehavior implements MoveBehavior {
  move(): void {
    console.log('Walking on ground');
  }
}

class QuackSound implements SoundBehavior {
  makeSound(): void {
    console.log('Quack!');
  }
}

class Animal {
  constructor(
    private moveBehavior: MoveBehavior,
    private soundBehavior: SoundBehavior
  ) {}
  
  performMove(): void {
    this.moveBehavior.move();
  }
  
  performSound(): void {
    this.soundBehavior.makeSound();
  }
  
  // Runtime behavior change
  setMoveBehavior(moveBehavior: MoveBehavior): void {
    this.moveBehavior = moveBehavior;
  }
}

// Usage
const duck = new Animal(new FlyBehavior(), new QuackSound());
duck.performMove(); // "Flying through the air"

// Change behavior at runtime
duck.setMoveBehavior(new SwimBehavior());
duck.performMove(); // "Swimming in water"
```

### Mixin Pattern
```typescript
// Mixin approach for multiple behaviors
type Constructor<T = {}> = new (...args: any[]) => T;

function Flyable<TBase extends Constructor>(Base: TBase) {
  return class extends Base {
    fly(): void {
      console.log('Flying...');
    }
  };
}

function Swimmable<TBase extends Constructor>(Base: TBase) {
  return class extends Base {
    swim(): void {
      console.log('Swimming...');
    }
  };
}

class Animal {
  name: string;
  
  constructor(name: string) {
    this.name = name;
  }
}

// Compose behaviors
class Duck extends Swimmable(Flyable(Animal)) {
  quack(): void {
    console.log('Quack!');
  }
}

const duck = new Duck('Donald');
duck.fly();   // "Flying..."
duck.swim();  // "Swimming..."
duck.quack(); // "Quack!"
```

---

## 6. Dependency Injection Patterns

Dependency injection promotes loose coupling and makes code more testable and maintainable.

### Constructor Injection
```typescript
interface Logger {
  log(message: string): void;
}

interface UserRepository {
  save(user: User): Promise<void>;
  findById(id: string): Promise<User | null>;
}

class ConsoleLogger implements Logger {
  log(message: string): void {
    console.log(`[LOG] ${message}`);
  }
}

class UserService {
  constructor(
    private userRepository: UserRepository,
    private logger: Logger
  ) {}
  
  async createUser(userData: any): Promise<User> {
    this.logger.log('Creating new user');
    
    const user = new User(userData);
    await this.userRepository.save(user);
    
    this.logger.log(`User created with ID: ${user.id}`);
    return user;
  }
}
```

### IoC Container with Awilix
```typescript
import { createContainer, asClass, asValue, InjectionMode } from 'awilix';

// Container setup
const container = createContainer({
  injectionMode: InjectionMode.CLASSIC
});

// Register dependencies
container.register({
  // Services
  userService: asClass(UserService),
  emailService: asClass(EmailService),
  
  // Repositories
  userRepository: asClass(MongoUserRepository),
  
  // Infrastructure
  logger: asClass(ConsoleLogger),
  database: asValue(new MongoDatabase('mongodb://localhost:27017'))
});

// Usage
const userService = container.resolve<UserService>('userService');
```

### Decorator-based DI with TypeDI
```typescript
import { Container, Service, Inject } from 'typedi';

@Service()
class EmailService {
  sendEmail(to: string, subject: string, body: string): void {
    console.log(`Sending email to ${to}: ${subject}`);
  }
}

@Service()
class UserService {
  constructor(
    @Inject('USER_REPOSITORY') private userRepository: UserRepository,
    private emailService: EmailService
  ) {}
  
  async registerUser(userData: any): Promise<User> {
    const user = await this.userRepository.create(userData);
    this.emailService.sendEmail(
      user.email, 
      'Welcome!', 
      'Welcome to our platform!'
    );
    return user;
  }
}

// Register repository
Container.set('USER_REPOSITORY', new MongoUserRepository());

// Resolve service
const userService = Container.get(UserService);
```

### Functional DI
```typescript
// Dependencies as function parameters
type Dependencies = {
  userRepository: UserRepository;
  emailService: EmailService;
  logger: Logger;
};

const createUserService = (deps: Dependencies) => ({
  async createUser(userData: any): Promise<User> {
    deps.logger.log('Creating user...');
    
    const user = await deps.userRepository.save(new User(userData));
    await deps.emailService.sendWelcome(user.email);
    
    deps.logger.log('User created successfully');
    return user;
  }
});

// Usage
const dependencies: Dependencies = {
  userRepository: new MongoUserRepository(),
  emailService: new EmailService(),
  logger: new ConsoleLogger()
};

const userService = createUserService(dependencies);
```

---

## 7. API Design Best Practices

### RESTful API Design

#### Resource-based URLs
```typescript
// ✅ Good REST endpoints
GET    /api/users           // Get all users
GET    /api/users/123       // Get user by ID
POST   /api/users           // Create new user
PUT    /api/users/123       // Update entire user
PATCH  /api/users/123       // Partial update
DELETE /api/users/123       // Delete user

// Nested resources
GET    /api/users/123/posts // Get posts by user
POST   /api/users/123/posts // Create post for user
```

#### Express.js Implementation
```typescript
import express from 'express';
import { body, param, validationResult } from 'express-validator';

const app = express();

// Middleware for validation errors
const handleValidationErrors = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// User routes with validation
app.get('/api/users', async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    res.json({ data: users, meta: { total: users.length } });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/users',
  [
    body('email').isEmail().normalizeEmail(),
    body('name').isLength({ min: 2, max: 50 }).trim(),
    body('age').isInt({ min: 18, max: 120 })
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const user = await userService.createUser(req.body);
      res.status(201).json({ data: user });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);

app.get('/api/users/:id',
  [param('id').isUUID()],
  handleValidationErrors,
  async (req, res) => {
    try {
      const user = await userService.getUserById(req.params.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json({ data: user });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);
```

### GraphQL API Design

#### Schema Definition
```typescript
import { buildSchema } from 'graphql';

const schema = buildSchema(`
  type User {
    id: ID!
    name: String!
    email: String!
    posts: [Post!]!
  }
  
  type Post {
    id: ID!
    title: String!
    content: String!
    author: User!
    createdAt: String!
  }
  
  input CreateUserInput {
    name: String!
    email: String!
  }
  
  input CreatePostInput {
    title: String!
    content: String!
    authorId: ID!
  }
  
  type Query {
    users: [User!]!
    user(id: ID!): User
    posts: [Post!]!
    post(id: ID!): Post
  }
  
  type Mutation {
    createUser(input: CreateUserInput!): User!
    createPost(input: CreatePostInput!): Post!
    updateUser(id: ID!, input: CreateUserInput!): User!
    deleteUser(id: ID!): Boolean!
  }
  
  type Subscription {
    userCreated: User!
    postCreated: Post!
  }
`);
```

#### Resolvers with DataLoader
```typescript
import DataLoader from 'dataloader';

// Batch loading to prevent N+1 queries
const userLoader = new DataLoader(async (userIds: readonly string[]) => {
  const users = await userRepository.findByIds([...userIds]);
  return userIds.map(id => users.find(user => user.id === id));
});

const postsByUserLoader = new DataLoader(async (userIds: readonly string[]) => {
  const posts = await postRepository.findByUserIds([...userIds]);
  return userIds.map(userId => 
    posts.filter(post => post.authorId === userId)
  );
});

const resolvers = {
  Query: {
    users: () => userRepository.findAll(),
    user: (_: any, { id }: { id: string }) => userLoader.load(id),
    posts: () => postRepository.findAll(),
    post: (_: any, { id }: { id: string }) => postRepository.findById(id),
  },
  
  Mutation: {
    createUser: async (_: any, { input }: { input: CreateUserInput }) => {
      const user = await userService.createUser(input);
      pubsub.publish('USER_CREATED', { userCreated: user });
      return user;
    },
    
    createPost: async (_: any, { input }: { input: CreatePostInput }) => {
      const post = await postService.createPost(input);
      pubsub.publish('POST_CREATED', { postCreated: post });
      return post;
    },
  },
  
  Subscription: {
    userCreated: {
      subscribe: () => pubsub.asyncIterator(['USER_CREATED']),
    },
    postCreated: {
      subscribe: () => pubsub.asyncIterator(['POST_CREATED']),
    },
  },
  
  User: {
    posts: (user: User) => postsByUserLoader.load(user.id),
  },
  
  Post: {
    author: (post: Post) => userLoader.load(post.authorId),
  },
};
```

### API Security and Rate Limiting

#### JWT Authentication Middleware
```typescript
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP',
  standardHeaders: true,
  legacyHeaders: false,
});

// Authentication middleware
const authenticateToken = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  jwt.verify(token, process.env.JWT_SECRET!, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Protected routes
app.use('/api', apiLimiter);
app.use('/api/protected', authenticateToken);

app.get('/api/protected/profile', (req, res) => {
  res.json({ user: req.user });
});
```

---

## 8. Security and Performance Principles

### Security Best Practices

#### Input Validation and Sanitization
```typescript
import helmet from 'helmet';
import validator from 'validator';
import xss from 'xss';

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Input validation utility
class InputValidator {
  static sanitizeString(input: string): string {
    return xss(validator.escape(input));
  }
  
  static validateEmail(email: string): boolean {
    return validator.isEmail(email);
  }
  
  static validatePassword(password: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    
    if (!/(?=.*[a-z])/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    
    if (!/(?=.*[A-Z])/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    
    if (!/(?=.*\d)/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    if (!/(?=.*[@$!%*?&])/.test(password)) {
      errors.push('Password must contain at least one special character');
    }
    
    return { valid: errors.length === 0, errors };
  }
}
```

#### Secure Password Hashing
```typescript
import bcrypt from 'bcrypt';
import crypto from 'crypto';

class PasswordService {
  private static readonly SALT_ROUNDS = 12;
  
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }
  
  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
  
  static generateSecureToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }
}

// Usage in user registration
async function registerUser(userData: any) {
  const validation = InputValidator.validatePassword(userData.password);
  if (!validation.valid) {
    throw new Error(`Password validation failed: ${validation.errors.join(', ')}`);
  }
  
  const hashedPassword = await PasswordService.hashPassword(userData.password);
  
  return userRepository.create({
    ...userData,
    password: hashedPassword,
  });
}
```

### Performance Optimization

#### Caching with Redis
```typescript
import Redis from 'ioredis';

class CacheService {
  private redis: Redis;
  
  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
    });
  }
  
  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.redis.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }
  
  async set(key: string, value: any, ttl: number = 3600): Promise<void> {
    try {
      await this.redis.setex(key, ttl, JSON.stringify(value));
    } catch (error) {
      console.error('Cache set error:', error);
    }
  }
  
  async del(key: string): Promise<void> {
    try {
      await this.redis.del(key);
    } catch (error) {
      console.error('Cache delete error:', error);
    }
  }
}

// Cache decorator
function Cacheable(ttl: number = 3600) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
    
    descriptor.value = async function (...args: any[]) {
      const cacheKey = `${target.constructor.name}:${propertyKey}:${JSON.stringify(args)}`;
      const cacheService = new CacheService();
      
      // Try cache first
      const cachedResult = await cacheService.get(cacheKey);
      if (cachedResult !== null) {
        return cachedResult;
      }
      
      // Execute original method
      const result = await originalMethod.apply(this, args);
      
      // Cache result
      await cacheService.set(cacheKey, result, ttl);
      
      return result;
    };
  };
}

// Usage
class UserService {
  @Cacheable(1800) // 30 minutes
  async getUserById(id: string): Promise<User | null> {
    return this.userRepository.findById(id);
  }
}
```

#### Database Query Optimization
```typescript
// Connection pooling
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20, // Maximum number of connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Query builder with prepared statements
class UserRepository {
  async findUserWithPosts(userId: string): Promise<UserWithPosts | null> {
    const query = `
      SELECT 
        u.id, u.name, u.email,
        COALESCE(
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'id', p.id,
              'title', p.title,
              'created_at', p.created_at
            )
          ) FILTER (WHERE p.id IS NOT NULL),
          '[]'
        ) as posts
      FROM users u
      LEFT JOIN posts p ON u.id = p.author_id
      WHERE u.id = $1
      GROUP BY u.id, u.name, u.email
    `;
    
    const result = await pool.query(query, [userId]);
    return result.rows[0] || null;
  }
  
  async findUsersWithPagination(page: number, limit: number): Promise<{ users: User[]; total: number }> {
    const offset = (page - 1) * limit;
    
    const [usersResult, countResult] = await Promise.all([
      pool.query('SELECT * FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2', [limit, offset]),
      pool.query('SELECT COUNT(*) FROM users')
    ]);
    
    return {
      users: usersResult.rows,
      total: parseInt(countResult.rows[0].count)
    };
  }
}
```

#### Memory Optimization
```typescript
// Object pooling for heavy objects
class ObjectPool<T> {
  private available: T[] = [];
  private inUse = new Set<T>();
  
  constructor(
    private createFn: () => T,
    private resetFn: (obj: T) => void,
    initialSize: number = 10
  ) {
    for (let i = 0; i < initialSize; i++) {
      this.available.push(this.createFn());
    }
  }
  
  acquire(): T {
    let obj = this.available.pop();
    if (!obj) {
      obj = this.createFn();
    }
    
    this.inUse.add(obj);
    return obj;
  }
  
  release(obj: T): void {
    if (this.inUse.has(obj)) {
      this.inUse.delete(obj);
      this.resetFn(obj);
      this.available.push(obj);
    }
  }
}

// Usage for expensive computations
const bufferPool = new ObjectPool(
  () => Buffer.alloc(1024 * 1024), // 1MB buffer
  (buffer) => buffer.fill(0),      // Reset buffer
  5                                // Initial pool size
);

async function processLargeData(data: any[]): Promise<any[]> {
  const buffer = bufferPool.acquire();
  
  try {
    // Process data using buffer
    return data.map(item => processItem(item, buffer));
  } finally {
    bufferPool.release(buffer);
  }
}
```

---

## Conclusion

These modern programming principles for 2025 emphasize:

1. **Type Safety**: Use TypeScript with strict mode for better error catching and code reliability
2. **Clean Architecture**: Separate concerns using SOLID principles and clean code patterns
3. **Functional Approaches**: Embrace immutability, pure functions, and composition
4. **Testability**: Use dependency injection and modular design for easier testing
5. **Security First**: Implement robust validation, authentication, and security measures
6. **Performance**: Optimize with caching, efficient queries, and resource management
7. **Modern Tooling**: Leverage ES modules, async/await, and current best practices

By following these principles, you'll create maintainable, scalable, and robust applications that align with current industry standards and prepare for future challenges.