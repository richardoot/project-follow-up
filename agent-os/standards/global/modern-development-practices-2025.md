# Bonnes Pratiques de Développement Logiciel Modernes 2025

## Table des Matières

1. [Clean Architecture et Domain-Driven Design](#clean-architecture-et-domain-driven-design)
2. [Méthodes de Refactoring Efficaces](#méthodes-de-refactoring-efficaces)
3. [Code Review et Pair Programming](#code-review-et-pair-programming)
4. [Design Patterns Modernes](#design-patterns-modernes)
5. [Documentation as Code](#documentation-as-code)
6. [Gestion d'Erreurs Avancée](#gestion-derreurs-avancée)
7. [Security by Design](#security-by-design)
8. [Dependency Injection et IoC](#dependency-injection-et-ioc)
9. [Event-Driven Architecture](#event-driven-architecture)
10. [Microservices et API Design](#microservices-et-api-design)
11. [Métriques et Qualité du Code](#métriques-et-qualité-du-code)
12. [Stratégies de Test Modernes](#stratégies-de-test-modernes)

---

## Clean Architecture et Domain-Driven Design

### Principes Modernes 2025

#### Combinaison Clean Architecture + DDD + CQRS
- **Clean Architecture** : Structure en couches avec séparation des préoccupations
- **DDD** : Modélisation du domaine avec langage ubiquitaire
- **CQRS** : Séparation commandes/requêtes pour la scalabilité

#### Implementation TypeScript
```typescript
// Domain Entity (DDD)
export class User {
  constructor(
    private readonly id: UserId,
    private readonly email: Email,
    private readonly profile: UserProfile
  ) {}
  
  updateProfile(newProfile: UserProfile): UserProfileUpdatedEvent {
    // Business logic
    return new UserProfileUpdatedEvent(this.id, newProfile);
  }
}

// Use Case (Clean Architecture)
export class UpdateUserProfileUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly eventBus: EventBus
  ) {}
  
  async execute(command: UpdateUserProfileCommand): Promise<void> {
    const user = await this.userRepository.findById(command.userId);
    const event = user.updateProfile(command.profile);
    await this.userRepository.save(user);
    await this.eventBus.publish(event);
  }
}
```

#### Patterns Frontend avec Vue.js + TypeScript
```typescript
// Composable avec DDD
export function useUserDomain() {
  const userService = inject<UserDomainService>('userService');
  
  const updateProfile = async (profileData: UpdateProfileDto) => {
    const command = new UpdateUserProfileCommand(profileData);
    return await userService.updateProfile(command);
  };
  
  return {
    updateProfile
  };
}

// Humble Component Pattern
<template>
  <UserProfileForm 
    :profile="profile"
    @update="handleProfileUpdate"
    :loading="isUpdating"
  />
</template>

<script setup lang="ts">
const { updateProfile } = useUserDomain();
const { profile, isUpdating } = useUserProfile();

const handleProfileUpdate = async (data: ProfileUpdateData) => {
  await updateProfile(data);
};
</script>
```

### Ressources et Références
- [DDD avec TypeScript et NestJS](https://github.com/gsaaraujo/DDD-Clean-Architecture-backend)
- [Clean Architecture Frontend](https://medium.com/@carolsancos/clean-architecture-meets-domain-driven-design-in-the-frontend-world-9c75e5f3e62e)
- [Guide .NET 2025](https://medium.com/@kerimkkara/net-8-9-with-clean-architecture-ddd-cqrs-the-ultimate-2025-guide-2e9169c0296d)

---

## Méthodes de Refactoring Efficaces

### Outils Automatisés 2025

#### AI-Powered Refactoring
- **GitHub Copilot** : Automatisation des corrections et refactoring
- **Tabnine** : Suggestions de refactoring contextuelles
- **Refraction** : Génération de tests et documentation automatique
- **Zencoder** : Agent IA pour cleanup et debugging

#### Outils TypeScript/JavaScript
```typescript
// Exemple avec Tsmod - Refactoring automatisé
import { Project } from 'ts-morph';

const project = new Project();
project.addSourceFilesAtPaths("src/**/*.ts");

// Refactoring automatique : renommer une fonction
const sourceFiles = project.getSourceFiles();
sourceFiles.forEach(sourceFile => {
  const functions = sourceFile.getFunctions();
  functions.forEach(func => {
    if (func.getName() === 'getCwd') {
      func.rename('getCurrentWorkingDirectory');
    }
  });
});

project.save();
```

#### VSCode Extensions Essentiels
- **JavaScript Booster** : Refactoring rapide (var → const/let)
- **SonarLint** : Détection de code à refactoriser
- **TypeScript Hero** : Organisation d'imports et refactoring

### Techniques Manuelles Modernes

#### Migration vers TypeScript
```typescript
// Avant (JavaScript legacy)
function processUser(user) {
  if (user && user.id) {
    return {
      id: user.id,
      name: user.name || 'Unknown',
      email: user.email
    };
  }
  return null;
}

// Après (TypeScript moderne)
interface User {
  id: string;
  name?: string;
  email: string;
}

interface ProcessedUser {
  id: string;
  name: string;
  email: string;
}

function processUser(user: User | null): ProcessedUser | null {
  if (!user?.id) return null;
  
  return {
    id: user.id,
    name: user.name ?? 'Unknown',
    email: user.email
  };
}
```

#### Modularisation et Clean Code
```typescript
// Regroupement en modules cohérents
export class UserService {
  constructor(
    private readonly repository: UserRepository,
    private readonly validator: UserValidator,
    private readonly notifier: NotificationService
  ) {}
  
  async createUser(userData: CreateUserDto): Promise<User> {
    await this.validator.validate(userData);
    const user = await this.repository.create(userData);
    await this.notifier.sendWelcomeEmail(user.email);
    return user;
  }
}
```

### Métriques d'Impact
- **43% d'amélioration** de la vitesse de développement avec refactoring
- **20% de bugs** détectés plus tôt avec TypeScript
- **35% d'amélioration** de la couverture de types avec NestJS

---

## Code Review et Pair Programming

### Meilleures Pratiques 2025

#### Rôles et Communication
```typescript
// Driver/Navigator Pattern
interface PairProgrammingSession {
  driver: Developer;    // Écrit le code
  navigator: Developer; // Review et guide
  switchInterval: number; // 15-25 minutes recommandé
}

// Communication efficace
const reviewGuidelines = {
  focus: ['readability', 'maintainability', 'performance', 'security'],
  tone: 'constructive',
  suggestions: 'specific and actionable'
};
```

#### Outils Collaboratifs Modernes

##### VS Code Live Share (Leader 2025)
```json
// settings.json pour pair programming
{
  "liveshare.audio.enabled": true,
  "liveshare.presence": true,
  "liveshare.showInStatusBar": "whileCollaborating"
}
```

##### Autres outils recommandés
- **CodeTogether** : Cross-IDE collaboration
- **Tuple** : Low-latency screen sharing
- **Codeanywhere** : Cloud-based IDE avec IA

### Template de Code Review

```markdown
## Code Review Checklist

### ✅ Fonctionnalité
- [ ] Le code fait ce qu'il est censé faire
- [ ] Les cas limites sont gérés
- [ ] Les erreurs sont correctement traitées

### 🏗️ Architecture
- [ ] Suit les principes SOLID
- [ ] Séparation des préoccupations respectée
- [ ] Patterns appropriés utilisés

### 🔒 Sécurité
- [ ] Validation des inputs
- [ ] Pas de données sensibles exposées
- [ ] Autorisation correcte

### 🚀 Performance
- [ ] Pas de N+1 queries
- [ ] Algorithmes optimaux
- [ ] Gestion mémoire appropriée

### 🧪 Tests
- [ ] Tests unitaires suffisants
- [ ] Tests d'intégration si nécessaire
- [ ] Couverture de code acceptable
```

---

## Design Patterns Modernes

### Patterns Vue.js 3 Composition API

#### Composables avec Thin Layer Reactivity
```typescript
// Business Logic (Pure)
export class UserAnalyticsService {
  calculateEngagement(user: User, activities: Activity[]): EngagementScore {
    // Pure business logic
    return new EngagementScore(/* calculation */);
  }
}

// Thin Reactive Layer
export function useUserAnalytics() {
  const service = new UserAnalyticsService();
  const engagement = ref<EngagementScore | null>(null);
  const isLoading = ref(false);
  
  const calculateUserEngagement = async (userId: string) => {
    isLoading.value = true;
    try {
      const user = await fetchUser(userId);
      const activities = await fetchActivities(userId);
      engagement.value = service.calculateEngagement(user, activities);
    } finally {
      isLoading.value = false;
    }
  };
  
  return {
    engagement: readonly(engagement),
    isLoading: readonly(isLoading),
    calculateUserEngagement
  };
}
```

#### Humble Components Pattern
```vue
<template>
  <div class="user-dashboard">
    <EngagementChart 
      :score="engagement?.score"
      :loading="isLoading"
    />
    <button @click="refresh">Actualiser</button>
  </div>
</template>

<script setup lang="ts">
interface Props {
  userId: string;
}

const props = defineProps<Props>();
const { engagement, isLoading, calculateUserEngagement } = useUserAnalytics();

const refresh = () => calculateUserEngagement(props.userId);

onMounted(() => refresh());
</script>
```

### Patterns NestJS Modernes

#### Decorators Pattern
```typescript
// Custom decorator pour validation
export function ValidateDto(validationClass: any) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    
    descriptor.value = async function (...args: any[]) {
      const dto = args[0];
      const errors = await validate(plainToClass(validationClass, dto));
      
      if (errors.length > 0) {
        throw new BadRequestException(errors);
      }
      
      return method.apply(this, args);
    };
  };
}

// Usage
@Controller('users')
export class UserController {
  @Post()
  @ValidateDto(CreateUserDto)
  async createUser(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }
}
```

### Patterns JavaScript/TypeScript 2025

#### Pattern Matching (avec ts-pattern)
```typescript
import { match } from 'ts-pattern';

type ApiResponse<T> = 
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };

function handleApiResponse<T>(response: ApiResponse<T>) {
  return match(response)
    .with({ status: 'loading' }, () => 'Chargement...')
    .with({ status: 'success' }, ({ data }) => `Données: ${JSON.stringify(data)}`)
    .with({ status: 'error' }, ({ error }) => `Erreur: ${error}`)
    .exhaustive();
}
```

#### Proxy-based Reactivity
```typescript
function createReactiveStore<T extends object>(initialState: T) {
  const listeners = new Set<() => void>();
  
  const state = new Proxy(initialState, {
    set(target, property, value) {
      const result = Reflect.set(target, property, value);
      listeners.forEach(listener => listener());
      return result;
    }
  });
  
  return {
    state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    }
  };
}
```

---

## Documentation as Code

### Générateurs Automatiques TypeScript

#### TypeDoc - Standard 2025
```typescript
/**
 * Service de gestion des utilisateurs
 * @example
 * ```typescript
 * const service = new UserService(repository);
 * const user = await service.createUser({
 *   email: 'user@example.com',
 *   name: 'John Doe'
 * });
 * ```
 */
export class UserService {
  /**
   * Crée un nouvel utilisateur
   * @param userData - Les données de l'utilisateur
   * @returns Promise résolvant vers l'utilisateur créé
   * @throws {ValidationError} Si les données sont invalides
   */
  async createUser(userData: CreateUserDto): Promise<User> {
    // Implementation
  }
}
```

#### Configuration TypeDoc
```json
// typedoc.json
{
  "entryPoints": ["./src/index.ts"],
  "out": "./docs",
  "theme": "default",
  "includeVersion": true,
  "excludePrivate": true,
  "excludeProtected": true,
  "excludeExternals": true,
  "readme": "README.md",
  "name": "Mon Projet API",
  "tsconfig": "./tsconfig.json"
}
```

#### TSDoc Standard
```typescript
/**
 * Calcule la distance entre deux points géographiques
 * 
 * @param lat1 - Latitude du premier point
 * @param lon1 - Longitude du premier point  
 * @param lat2 - Latitude du second point
 * @param lon2 - Longitude du second point
 * @returns Distance en kilomètres
 * 
 * @example Calcul de distance Paris-Lyon
 * ```typescript
 * const distance = calculateDistance(48.8566, 2.3522, 45.7640, 4.8357);
 * console.log(`Distance: ${distance} km`);
 * ```
 * 
 * @see {@link https://en.wikipedia.org/wiki/Haversine_formula | Formule Haversine}
 * @since 1.2.0
 */
export function calculateDistance(
  lat1: number, 
  lon1: number, 
  lat2: number, 
  lon2: number
): number {
  // Implementation using Haversine formula
}
```

### Documentation Interactive

#### OpenAPI/Swagger pour APIs
```typescript
// NestJS avec Swagger
@ApiTags('users')
@Controller('users')
export class UserController {
  @Post()
  @ApiOperation({ summary: 'Créer un utilisateur' })
  @ApiBody({ type: CreateUserDto })
  @ApiResponse({ 
    status: 201, 
    description: 'Utilisateur créé avec succès',
    type: User 
  })
  async createUser(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.userService.create(createUserDto);
  }
}
```

### AI-Powered Documentation

#### TSDoc Generator
```typescript
// Avant - Code sans documentation
function processPayment(amount, currency, paymentMethod) {
  if (amount <= 0) throw new Error('Invalid amount');
  // ... logic
}

// Après - Documentation générée par IA
/**
 * Traite un paiement avec validation et gestion d'erreurs
 * @param amount - Montant du paiement (doit être positif)
 * @param currency - Code devise (ISO 4217)
 * @param paymentMethod - Méthode de paiement acceptée
 * @throws {Error} Si le montant est invalide ou négatif
 * @returns Promise<PaymentResult> Résultat du traitement
 */
function processPayment(
  amount: number, 
  currency: string, 
  paymentMethod: PaymentMethod
): Promise<PaymentResult>
```

---

## Gestion d'Erreurs Avancée

### Error Boundaries et Graceful Degradation

#### Stratégie d'Isolation des Erreurs
```typescript
// Error Boundary Service
export class ErrorBoundaryService {
  private readonly circuitBreakers = new Map<string, CircuitBreaker>();
  
  async executeWithBoundary<T>(
    operation: string,
    fn: () => Promise<T>,
    fallback?: () => Promise<T>
  ): Promise<T> {
    const circuitBreaker = this.getOrCreateCircuitBreaker(operation);
    
    try {
      return await circuitBreaker.execute(fn);
    } catch (error) {
      this.logger.error(`Operation ${operation} failed`, error);
      
      if (fallback) {
        this.logger.info(`Using fallback for ${operation}`);
        return await fallback();
      }
      
      throw new BoundaryError(operation, error);
    }
  }
}
```

#### Circuit Breaker Pattern
```typescript
export class CircuitBreaker {
  private failures = 0;
  private lastFailureTime = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';
  
  constructor(
    private readonly threshold: number = 5,
    private readonly timeout: number = 60000
  ) {}
  
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureTime < this.timeout) {
        throw new CircuitOpenError();
      }
      this.state = 'HALF_OPEN';
    }
    
    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }
  
  private onSuccess() {
    this.failures = 0;
    this.state = 'CLOSED';
  }
  
  private onFailure() {
    this.failures++;
    this.lastFailureTime = Date.now();
    
    if (this.failures >= this.threshold) {
      this.state = 'OPEN';
    }
  }
}
```

### Monitoring et Observabilité

#### Structured Logging
```typescript
import { Logger } from '@nestjs/common';

export class StructuredLogger {
  private readonly logger = new Logger();
  
  logError(error: Error, context: LogContext) {
    this.logger.error({
      message: error.message,
      stack: error.stack,
      userId: context.userId,
      requestId: context.requestId,
      operation: context.operation,
      timestamp: new Date().toISOString(),
      severity: 'ERROR'
    });
  }
  
  logPerformance(operation: string, duration: number, context: LogContext) {
    this.logger.log({
      type: 'PERFORMANCE',
      operation,
      duration,
      userId: context.userId,
      requestId: context.requestId,
      timestamp: new Date().toISOString()
    });
  }
}
```

#### Health Checks et Métriques
```typescript
@Injectable()
export class HealthService {
  constructor(
    private readonly database: DatabaseService,
    private readonly redis: RedisService,
    private readonly externalApi: ExternalApiService
  ) {}
  
  @HealthCheck()
  async checkHealth(): Promise<HealthCheckResult> {
    return this.health.check([
      () => this.database.pingCheck('database'),
      () => this.redis.pingCheck('redis'),
      () => this.externalApi.pingCheck('external-api', { timeout: 3000 })
    ]);
  }
}
```

### Gestion d'Erreurs Frontend (Vue.js)

#### Global Error Handler
```typescript
// main.ts
const app = createApp(App);

app.config.errorHandler = (error: Error, instance, info) => {
  const errorService = app.config.globalProperties.$errorService;
  
  errorService.captureException(error, {
    component: instance?.$options.name,
    info,
    route: router.currentRoute.value.path
  });
};

// Error Service
export class ErrorService {
  captureException(error: Error, context: ErrorContext) {
    // Log to external service (Sentry, LogRocket, etc.)
    console.error('Application Error:', {
      message: error.message,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString()
    });
    
    // Show user-friendly message
    this.showUserNotification(error);
  }
  
  private showUserNotification(error: Error) {
    const message = this.getUserFriendlyMessage(error);
    // Show toast/notification
  }
}
```

---

## Security by Design

### Principes Fondamentaux 2025

#### Type Safety et Validation
```typescript
// Validation stricte avec Zod
import { z } from 'zod';

const CreateUserSchema = z.object({
  email: z.string().email().max(254),
  password: z.string()
    .min(12, "Le mot de passe doit contenir au moins 12 caractères")
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
           "Mot de passe trop faible"),
  name: z.string().min(1).max(100).trim(),
  role: z.enum(['USER', 'ADMIN', 'MODERATOR'])
});

type CreateUserDto = z.infer<typeof CreateUserSchema>;

// Validation middleware
export function validateDto<T>(schema: z.ZodSchema<T>) {
  return (target: any, propertyName: string, descriptor: PropertyDescriptor) => {
    const method = descriptor.value;
    
    descriptor.value = function (...args: any[]) {
      const dto = args[0];
      const result = schema.safeParse(dto);
      
      if (!result.success) {
        throw new ValidationException(result.error.issues);
      }
      
      return method.apply(this, [result.data, ...args.slice(1)]);
    };
  };
}
```

#### Input Sanitization
```typescript
import DOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';

export class InputSanitizer {
  private readonly window = new JSDOM('').window;
  private readonly purify = DOMPurify(this.window);
  
  sanitizeHtml(input: string): string {
    return this.purify.sanitize(input, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
      ALLOWED_ATTR: []
    });
  }
  
  sanitizeUserInput(input: string): string {
    return input
      .trim()
      .replace(/[<>\"']/g, '') // Remove potentially dangerous characters
      .substring(0, 1000); // Limit length
  }
  
  validateSqlInput(input: string): boolean {
    const sqlInjectionPatterns = [
      /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER)\b)/i,
      /(;|\-\-|\/\*|\*\/|xp_|sp_)/i
    ];
    
    return !sqlInjectionPatterns.some(pattern => pattern.test(input));
  }
}
```

#### Authentication & Authorization
```typescript
// JWT avec refresh tokens
@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
    private readonly tokenBlacklist: TokenBlacklistService
  ) {}
  
  async login(credentials: LoginDto): Promise<AuthResult> {
    const user = await this.validateUser(credentials);
    
    if (!user) {
      throw new UnauthorizedException('Identifiants invalides');
    }
    
    const tokens = await this.generateTokens(user);
    
    // Log successful login
    this.logger.log(`User ${user.id} logged in`, {
      userId: user.id,
      ip: credentials.ip,
      userAgent: credentials.userAgent
    });
    
    return {
      user: this.sanitizeUser(user),
      ...tokens
    };
  }
  
  private async generateTokens(user: User) {
    const payload = { 
      sub: user.id, 
      email: user.email, 
      role: user.role 
    };
    
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, { expiresIn: '15m' }),
      this.jwtService.signAsync(payload, { expiresIn: '7d' })
    ]);
    
    return { accessToken, refreshToken };
  }
}

// Rate Limiting
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly requests = new Map<string, number[]>();
  
  constructor(
    private readonly limit: number = 100,
    private readonly windowMs: number = 15 * 60 * 1000 // 15 minutes
  ) {}
  
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const key = this.getClientKey(request);
    
    const now = Date.now();
    const requests = this.requests.get(key) || [];
    
    // Remove expired requests
    const validRequests = requests.filter(time => now - time < this.windowMs);
    
    if (validRequests.length >= this.limit) {
      throw new ThrottlerException('Rate limit exceeded');
    }
    
    validRequests.push(now);
    this.requests.set(key, validRequests);
    
    return true;
  }
  
  private getClientKey(request: any): string {
    return `${request.ip}:${request.user?.id || 'anonymous'}`;
  }
}
```

#### Secure Headers et Configuration
```typescript
// Security middleware pour Express/NestJS
export function setupSecurity(app: INestApplication) {
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    }
  }));
  
  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  });
}
```

---

## Dependency Injection et IoC

### NestJS Dependency Injection Moderne

#### Principes et Best Practices 2025
```typescript
// Service avec DI
@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly emailService: EmailService,
    private readonly auditService: AuditService,
    @Inject('ENCRYPTION_SERVICE') 
    private readonly encryptionService: EncryptionService
  ) {}
  
  async createUser(userData: CreateUserDto): Promise<User> {
    // Validation
    await this.validateUserData(userData);
    
    // Business logic
    const encryptedPassword = await this.encryptionService.hash(userData.password);
    const user = await this.userRepository.create({
      ...userData,
      password: encryptedPassword
    });
    
    // Side effects
    await Promise.all([
      this.emailService.sendWelcomeEmail(user.email),
      this.auditService.logUserCreation(user.id)
    ]);
    
    return user;
  }
}
```

#### Custom Providers et Factories
```typescript
// Dynamic module configuration
@Module({})
export class DatabaseModule {
  static forRoot(options: DatabaseOptions): DynamicModule {
    return {
      module: DatabaseModule,
      providers: [
        {
          provide: 'DATABASE_CONNECTION',
          useFactory: async (): Promise<Connection> => {
            return await createConnection(options);
          }
        },
        {
          provide: UserRepository,
          useClass: options.type === 'mongodb' 
            ? MongoUserRepository 
            : PostgresUserRepository
        }
      ],
      exports: ['DATABASE_CONNECTION', UserRepository],
      global: true
    };
  }
}

// Usage dans AppModule
@Module({
  imports: [
    DatabaseModule.forRoot({
      type: 'mongodb',
      url: process.env.DATABASE_URL
    })
  ]
})
export class AppModule {}
```

#### Interface-based Injection avec Tokens
```typescript
// Interface et token
export interface INotificationService {
  sendNotification(to: string, message: string): Promise<void>;
}

export const NOTIFICATION_SERVICE = Symbol('INotificationService');

// Implémentations
@Injectable()
export class EmailNotificationService implements INotificationService {
  async sendNotification(to: string, message: string): Promise<void> {
    // Email implementation
  }
}

@Injectable()
export class SmsNotificationService implements INotificationService {
  async sendNotification(to: string, message: string): Promise<void> {
    // SMS implementation
  }
}

// Provider configuration
{
  provide: NOTIFICATION_SERVICE,
  useClass: process.env.NODE_ENV === 'production' 
    ? EmailNotificationService 
    : SmsNotificationService
}

// Usage
@Injectable()
export class OrderService {
  constructor(
    @Inject(NOTIFICATION_SERVICE)
    private readonly notificationService: INotificationService
  ) {}
}
```

### IoC Container Personnalisé (TypeScript)

#### Implementation from Scratch
```typescript
type Constructor<T = {}> = new (...args: any[]) => T;
type ServiceIdentifier<T = any> = Constructor<T> | string | symbol;

export class DIContainer {
  private services = new Map<ServiceIdentifier, any>();
  private singletons = new Map<ServiceIdentifier, any>();
  
  bind<T>(identifier: ServiceIdentifier<T>): BindingBuilder<T> {
    return new BindingBuilder(this, identifier);
  }
  
  get<T>(identifier: ServiceIdentifier<T>): T {
    const binding = this.services.get(identifier);
    
    if (!binding) {
      throw new Error(`Service ${String(identifier)} not found`);
    }
    
    if (binding.scope === 'singleton') {
      if (!this.singletons.has(identifier)) {
        this.singletons.set(identifier, this.createInstance(binding));
      }
      return this.singletons.get(identifier);
    }
    
    return this.createInstance(binding);
  }
  
  private createInstance(binding: ServiceBinding): any {
    if (binding.factory) {
      return binding.factory(this);
    }
    
    const dependencies = binding.dependencies?.map(dep => this.get(dep)) || [];
    return new binding.constructor(...dependencies);
  }
}

// Usage
const container = new DIContainer();

container.bind<IUserRepository>('UserRepository')
  .to(MongoUserRepository)
  .inSingletonScope();

container.bind<UserService>(UserService)
  .toSelf()
  .withDependencies(['UserRepository']);

const userService = container.get(UserService);
```

### Testing avec DI

#### Mock Services pour Tests
```typescript
describe('UserService', () => {
  let userService: UserService;
  let mockUserRepository: jest.Mocked<UserRepository>;
  let mockEmailService: jest.Mocked<EmailService>;
  
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: UserRepository,
          useValue: {
            create: jest.fn(),
            findById: jest.fn(),
            update: jest.fn()
          }
        },
        {
          provide: EmailService,
          useValue: {
            sendWelcomeEmail: jest.fn()
          }
        }
      ]
    }).compile();
    
    userService = module.get<UserService>(UserService);
    mockUserRepository = module.get(UserRepository);
    mockEmailService = module.get(EmailService);
  });
  
  it('should create user and send welcome email', async () => {
    const userData = { email: 'test@example.com', name: 'Test User' };
    const createdUser = { id: '1', ...userData };
    
    mockUserRepository.create.mockResolvedValue(createdUser);
    mockEmailService.sendWelcomeEmail.mockResolvedValue(undefined);
    
    const result = await userService.createUser(userData);
    
    expect(mockUserRepository.create).toHaveBeenCalledWith(userData);
    expect(mockEmailService.sendWelcomeEmail).toHaveBeenCalledWith(userData.email);
    expect(result).toEqual(createdUser);
  });
});
```

---

## Event-Driven Architecture

### CQRS et Event Sourcing avec TypeScript

#### Architecture CQRS
```typescript
// Command
export class CreateUserCommand {
  constructor(
    public readonly email: string,
    public readonly name: string,
    public readonly password: string
  ) {}
}

// Command Handler
@CommandHandler(CreateUserCommand)
export class CreateUserCommandHandler implements ICommandHandler<CreateUserCommand> {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly eventBus: EventBus
  ) {}
  
  async execute(command: CreateUserCommand): Promise<void> {
    const user = User.create(command.email, command.name, command.password);
    await this.userRepository.save(user);
    
    // Publish domain events
    user.getUncommittedEvents().forEach(event => {
      this.eventBus.publish(event);
    });
    
    user.markEventsAsCommitted();
  }
}

// Query
export class GetUserQuery {
  constructor(public readonly userId: string) {}
}

// Query Handler
@QueryHandler(GetUserQuery)
export class GetUserQueryHandler implements IQueryHandler<GetUserQuery> {
  constructor(private readonly userReadRepository: UserReadRepository) {}
  
  async execute(query: GetUserQuery): Promise<UserReadModel> {
    return await this.userReadRepository.findById(query.userId);
  }
}
```

#### Event Sourcing Implementation
```typescript
// Domain Event
export abstract class DomainEvent {
  constructor(
    public readonly aggregateId: string,
    public readonly version: number,
    public readonly occurredOn: Date = new Date()
  ) {}
}

export class UserCreatedEvent extends DomainEvent {
  constructor(
    aggregateId: string,
    version: number,
    public readonly email: string,
    public readonly name: string
  ) {
    super(aggregateId, version);
  }
}

// Event Store
export interface EventStore {
  saveEvents(aggregateId: string, events: DomainEvent[], expectedVersion: number): Promise<void>;
  getEvents(aggregateId: string): Promise<DomainEvent[]>;
}

@Injectable()
export class EventStoreImpl implements EventStore {
  constructor(private readonly database: Database) {}
  
  async saveEvents(aggregateId: string, events: DomainEvent[], expectedVersion: number): Promise<void> {
    const eventRecords = events.map((event, index) => ({
      aggregateId,
      version: expectedVersion + index + 1,
      eventType: event.constructor.name,
      eventData: JSON.stringify(event),
      occurredOn: event.occurredOn
    }));
    
    await this.database.collection('events').insertMany(eventRecords);
  }
  
  async getEvents(aggregateId: string): Promise<DomainEvent[]> {
    const records = await this.database
      .collection('events')
      .find({ aggregateId })
      .sort({ version: 1 })
      .toArray();
    
    return records.map(record => this.deserializeEvent(record));
  }
}
```

#### Aggregate Root Pattern
```typescript
export abstract class AggregateRoot {
  private uncommittedEvents: DomainEvent[] = [];
  protected version = 0;
  
  protected applyEvent(event: DomainEvent): void {
    this.uncommittedEvents.push(event);
    this.version++;
    this.apply(event);
  }
  
  protected abstract apply(event: DomainEvent): void;
  
  getUncommittedEvents(): DomainEvent[] {
    return [...this.uncommittedEvents];
  }
  
  markEventsAsCommitted(): void {
    this.uncommittedEvents = [];
  }
  
  loadFromHistory(events: DomainEvent[]): void {
    events.forEach(event => {
      this.apply(event);
      this.version++;
    });
  }
}

export class User extends AggregateRoot {
  private constructor(
    private readonly id: string,
    private email: string,
    private name: string
  ) {
    super();
  }
  
  static create(email: string, name: string, password: string): User {
    const id = generateId();
    const user = new User(id, email, name);
    
    user.applyEvent(new UserCreatedEvent(id, 0, email, name));
    return user;
  }
  
  updateProfile(newName: string): void {
    if (this.name !== newName) {
      this.applyEvent(new UserProfileUpdatedEvent(this.id, this.version, newName));
    }
  }
  
  protected apply(event: DomainEvent): void {
    if (event instanceof UserCreatedEvent) {
      // Apply user created logic
    } else if (event instanceof UserProfileUpdatedEvent) {
      this.name = event.newName;
    }
  }
}
```

### Event Bus et Messaging

#### Event Bus Implementation
```typescript
export interface EventBus {
  publish<T extends DomainEvent>(event: T): Promise<void>;
  publishAll<T extends DomainEvent>(events: T[]): Promise<void>;
  subscribe<T extends DomainEvent>(
    eventType: new (...args: any[]) => T,
    handler: EventHandler<T>
  ): void;
}

@Injectable()
export class InMemoryEventBus implements EventBus {
  private handlers = new Map<string, EventHandler<any>[]>();
  
  async publish<T extends DomainEvent>(event: T): Promise<void> {
    const eventType = event.constructor.name;
    const handlers = this.handlers.get(eventType) || [];
    
    await Promise.all(
      handlers.map(handler => handler.handle(event))
    );
  }
  
  async publishAll<T extends DomainEvent>(events: T[]): Promise<void> {
    await Promise.all(events.map(event => this.publish(event)));
  }
  
  subscribe<T extends DomainEvent>(
    eventType: new (...args: any[]) => T,
    handler: EventHandler<T>
  ): void {
    const typeName = eventType.name;
    const handlers = this.handlers.get(typeName) || [];
    handlers.push(handler);
    this.handlers.set(typeName, handlers);
  }
}

// Event Handler
export interface EventHandler<T extends DomainEvent> {
  handle(event: T): Promise<void>;
}

@EventsHandler(UserCreatedEvent)
export class UserCreatedEventHandler implements EventHandler<UserCreatedEvent> {
  constructor(
    private readonly emailService: EmailService,
    private readonly userProjectionService: UserProjectionService
  ) {}
  
  async handle(event: UserCreatedEvent): Promise<void> {
    await Promise.all([
      this.emailService.sendWelcomeEmail(event.email),
      this.userProjectionService.createUserProjection(event)
    ]);
  }
}
```

---

## Microservices et API Design

### Patterns Microservices 2025

#### API Gateway Pattern
```typescript
// API Gateway avec NestJS
@Injectable()
export class ApiGatewayService {
  constructor(
    private readonly httpService: HttpService,
    private readonly loadBalancer: LoadBalancerService,
    private readonly circuitBreaker: CircuitBreakerService
  ) {}
  
  async routeRequest(
    service: string,
    path: string,
    method: string,
    body?: any,
    headers?: Record<string, string>
  ): Promise<any> {
    const serviceUrl = await this.loadBalancer.getServiceUrl(service);
    
    return this.circuitBreaker.execute(
      `${service}-${method}-${path}`,
      () => this.httpService.request({
        url: `${serviceUrl}${path}`,
        method: method as any,
        data: body,
        headers,
        timeout: 5000
      }).toPromise(),
      () => this.getDefaultResponse(service, path)
    );
  }
  
  private getDefaultResponse(service: string, path: string) {
    // Fallback responses based on service and path
    return { error: 'Service temporarily unavailable' };
  }
}

@Controller()
export class ApiGatewayController {
  constructor(private readonly gatewayService: ApiGatewayService) {}
  
  @All('api/:service/*')
  async proxyRequest(
    @Param('service') service: string,
    @Req() request: Request,
    @Res() response: Response
  ) {
    const path = request.url.replace(`/api/${service}`, '');
    
    try {
      const result = await this.gatewayService.routeRequest(
        service,
        path,
        request.method,
        request.body,
        request.headers as Record<string, string>
      );
      
      response.json(result.data);
    } catch (error) {
      response.status(503).json({
        error: 'Service unavailable',
        service,
        path
      });
    }
  }
}
```

#### Service Discovery et Load Balancing
```typescript
@Injectable()
export class ServiceDiscoveryService {
  private services = new Map<string, ServiceInstance[]>();
  
  registerService(name: string, instance: ServiceInstance): void {
    const instances = this.services.get(name) || [];
    instances.push(instance);
    this.services.set(name, instances);
    
    // Health check
    this.startHealthCheck(name, instance);
  }
  
  getService(name: string): ServiceInstance | null {
    const instances = this.services.get(name) || [];
    const healthyInstances = instances.filter(i => i.healthy);
    
    if (healthyInstances.length === 0) return null;
    
    // Round-robin load balancing
    return healthyInstances[Math.floor(Math.random() * healthyInstances.length)];
  }
  
  private async startHealthCheck(serviceName: string, instance: ServiceInstance) {
    setInterval(async () => {
      try {
        await fetch(`${instance.url}/health`, { timeout: 3000 });
        instance.healthy = true;
      } catch {
        instance.healthy = false;
      }
    }, 30000);
  }
}
```

### API Design Moderne

#### RESTful API avec OpenAPI
```typescript
// DTOs avec validation
export class CreateProductDto {
  @ApiProperty({ description: 'Nom du produit', minLength: 1, maxLength: 100 })
  @IsString()
  @Length(1, 100)
  name: string;
  
  @ApiProperty({ description: 'Prix en euros', minimum: 0 })
  @IsNumber()
  @Min(0)
  price: number;
  
  @ApiProperty({ description: 'Catégorie du produit' })
  @IsEnum(ProductCategory)
  category: ProductCategory;
  
  @ApiProperty({ description: 'Tags optionnels', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

// Controller avec documentation
@ApiTags('products')
@Controller('products')
export class ProductController {
  @Post()
  @ApiOperation({ summary: 'Créer un produit' })
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({ status: 201, description: 'Produit créé', type: Product })
  @ApiResponse({ status: 400, description: 'Données invalides' })
  async createProduct(@Body() createProductDto: CreateProductDto): Promise<Product> {
    return this.productService.create(createProductDto);
  }
  
  @Get()
  @ApiOperation({ summary: 'Lister les produits avec pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'category', required: false, enum: ProductCategory })
  async getProducts(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('category') category?: ProductCategory
  ): Promise<PaginatedResponse<Product>> {
    return this.productService.findAll({ page, limit, category });
  }
}
```

#### GraphQL API Design
```typescript
// GraphQL Schema avec TypeGraphQL
@ObjectType()
export class Product {
  @Field(() => ID)
  id: string;
  
  @Field()
  name: string;
  
  @Field(() => Float)
  price: number;
  
  @Field(() => ProductCategory)
  category: ProductCategory;
  
  @Field(() => [String], { nullable: true })
  tags?: string[];
  
  @Field(() => Date)
  createdAt: Date;
}

@InputType()
export class CreateProductInput {
  @Field()
  @Length(1, 100)
  name: string;
  
  @Field(() => Float)
  @Min(0)
  price: number;
  
  @Field(() => ProductCategory)
  category: ProductCategory;
  
  @Field(() => [String], { nullable: true })
  tags?: string[];
}

@Resolver(() => Product)
export class ProductResolver {
  constructor(private readonly productService: ProductService) {}
  
  @Query(() => [Product])
  async products(
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
    @Args('offset', { type: () => Int, defaultValue: 0 }) offset: number,
    @Args('category', { type: () => ProductCategory, nullable: true }) category?: ProductCategory
  ): Promise<Product[]> {
    return this.productService.findAll({ limit, offset, category });
  }
  
  @Mutation(() => Product)
  async createProduct(
    @Args('input') input: CreateProductInput
  ): Promise<Product> {
    return this.productService.create(input);
  }
  
  @ResolveField(() => User)
  async creator(@Parent() product: Product): Promise<User> {
    return this.userService.findById(product.creatorId);
  }
}
```

#### API Versioning Strategy
```typescript
// Version-based routing
@Controller({ version: '1', path: 'users' })
export class UserV1Controller {
  @Get()
  async getUsers(): Promise<UserV1[]> {
    // V1 implementation
  }
}

@Controller({ version: '2', path: 'users' })
export class UserV2Controller {
  @Get()
  async getUsers(): Promise<UserV2[]> {
    // V2 implementation with new fields
  }
}

// App configuration
const app = await NestFactory.create(AppModule);
app.enableVersioning({
  type: VersioningType.URI,
  prefix: 'v'
});
```

---

## Métriques et Qualité du Code

### Outils d'Analyse Statique 2025

#### Configuration SonarQube TypeScript
```yaml
# sonar-project.properties
sonar.projectKey=my-typescript-project
sonar.projectName=My TypeScript Project
sonar.projectVersion=1.0.0

sonar.sources=src
sonar.tests=src
sonar.test.inclusions=**/*.test.ts,**/*.spec.ts
sonar.typescript.lcov.reportPaths=coverage/lcov.info
sonar.coverage.exclusions=**/*.test.ts,**/*.spec.ts,**/node_modules/**

# Quality gates
sonar.qualitygate.wait=true
```

#### ESLint Configuration Avancée
```json
{
  "extends": [
    "@typescript-eslint/recommended",
    "@typescript-eslint/recommended-requiring-type-checking",
    "plugin:security/recommended",
    "plugin:sonarjs/recommended"
  ],
  "parser": "@typescript-eslint/parser",
  "parserOptions": {
    "project": "./tsconfig.json"
  },
  "plugins": [
    "@typescript-eslint",
    "security",
    "sonarjs",
    "import"
  ],
  "rules": {
    // Code quality
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/prefer-readonly": "error",
    "@typescript-eslint/explicit-function-return-type": "warn",
    
    // Security
    "security/detect-object-injection": "error",
    "security/detect-non-literal-regexp": "error",
    
    // Complexity
    "sonarjs/cognitive-complexity": ["error", 15],
    "sonarjs/no-duplicate-string": "error",
    "complexity": ["error", 10],
    
    // Performance
    "prefer-const": "error",
    "no-var": "error"
  }
}
```

### Métriques Essentielles 2025

#### Code Quality Metrics
```typescript
// Automated metrics collection
export class CodeMetricsCollector {
  async collectMetrics(projectPath: string): Promise<ProjectMetrics> {
    const files = await this.getTypeScriptFiles(projectPath);
    
    return {
      cyclomaticComplexity: await this.calculateCyclomaticComplexity(files),
      cognitiveComplexity: await this.calculateCognitiveComplexity(files),
      codeChurn: await this.calculateCodeChurn(projectPath),
      testCoverage: await this.getTestCoverage(),
      technicalDebt: await this.calculateTechnicalDebt(files),
      duplicatedLines: await this.findDuplicatedCode(files),
      maintainabilityIndex: await this.calculateMaintainabilityIndex(files)
    };
  }
  
  private async calculateCyclomaticComplexity(files: string[]): Promise<number> {
    // Use complexity analysis tools
    const complexities = await Promise.all(
      files.map(file => this.analyzeFileComplexity(file))
    );
    
    return complexities.reduce((sum, complexity) => sum + complexity, 0) / files.length;
  }
  
  private async calculateCodeChurn(projectPath: string): Promise<ChurnMetrics> {
    const gitHistory = await this.getGitHistory(projectPath, 30); // Last 30 days
    
    return {
      linesAdded: gitHistory.additions,
      linesDeleted: gitHistory.deletions,
      filesChanged: gitHistory.changedFiles.length,
      changeFrequency: gitHistory.commits.length / 30
    };
  }
}

interface ProjectMetrics {
  cyclomaticComplexity: number;
  cognitiveComplexity: number;
  codeChurn: ChurnMetrics;
  testCoverage: CoverageMetrics;
  technicalDebt: DebtMetrics;
  duplicatedLines: number;
  maintainabilityIndex: number;
}
```

#### Quality Gates Implementation
```typescript
export class QualityGateService {
  private readonly thresholds: QualityThresholds = {
    testCoverage: 80,
    cyclomaticComplexity: 10,
    cognitiveComplexity: 15,
    duplicatedLines: 3,
    technicalDebtRatio: 5,
    securityHotspots: 0,
    bugs: 0
  };
  
  async evaluateQuality(metrics: ProjectMetrics): Promise<QualityGateResult> {
    const checks: QualityCheck[] = [
      {
        name: 'Test Coverage',
        value: metrics.testCoverage.percentage,
        threshold: this.thresholds.testCoverage,
        passed: metrics.testCoverage.percentage >= this.thresholds.testCoverage
      },
      {
        name: 'Cyclomatic Complexity',
        value: metrics.cyclomaticComplexity,
        threshold: this.thresholds.cyclomaticComplexity,
        passed: metrics.cyclomaticComplexity <= this.thresholds.cyclomaticComplexity
      },
      {
        name: 'Code Duplication',
        value: metrics.duplicatedLines,
        threshold: this.thresholds.duplicatedLines,
        passed: metrics.duplicatedLines <= this.thresholds.duplicatedLines
      }
    ];
    
    const failedChecks = checks.filter(check => !check.passed);
    
    return {
      passed: failedChecks.length === 0,
      checks,
      failedChecks,
      score: this.calculateQualityScore(checks)
    };
  }
  
  private calculateQualityScore(checks: QualityCheck[]): number {
    const passedChecks = checks.filter(check => check.passed).length;
    return (passedChecks / checks.length) * 100;
  }
}
```

### Automation et CI/CD

#### GitHub Actions pour Quality Gates
```yaml
name: Code Quality Check

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  quality-check:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0  # Needed for SonarQube
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests with coverage
        run: npm run test:coverage
      
      - name: Run ESLint
        run: npm run lint
      
      - name: Run TypeScript compiler
        run: npm run type-check
      
      - name: SonarQube Scan
        uses: sonarqube-quality-gate-action@master
        env:
          SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
        
      - name: Quality Gate Check
        run: npm run quality-gate
        
      - name: Comment PR with Quality Report
        if: github.event_name == 'pull_request'
        uses: actions/github-script@v6
        with:
          script: |
            const qualityReport = require('./quality-report.json');
            
            const comment = `
            ## 📊 Code Quality Report
            
            **Quality Score:** ${qualityReport.score}%
            **Status:** ${qualityReport.passed ? '✅ Passed' : '❌ Failed'}
            
            ### Quality Checks
            ${qualityReport.checks.map(check => 
              `- ${check.passed ? '✅' : '❌'} **${check.name}**: ${check.value} (threshold: ${check.threshold})`
            ).join('\n')}
            
            ${qualityReport.failedChecks.length > 0 ? 
              '### ⚠️ Issues to Address\n' + 
              qualityReport.failedChecks.map(check => `- ${check.name}: ${check.value}`).join('\n')
              : '### 🎉 All quality checks passed!'}
            `;
            
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: comment
            });
```

---

## Stratégies de Test Modernes

### Testing Frameworks 2025

#### Vitest vs Jest Comparison
```typescript
// Configuration Vitest (Recommandé 2025)
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      threshold: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80
        }
      }
    }
  }
});

// Test setup
import { beforeAll, afterAll, beforeEach } from 'vitest';
import { config } from '@vue/test-utils';

beforeAll(() => {
  config.global.plugins = [router, store];
});

beforeEach(() => {
  vi.clearAllMocks();
});
```

#### TDD avec TypeScript et Vitest
```typescript
// Test First (TDD)
describe('UserService', () => {
  let userService: UserService;
  let mockRepository: MockProxy<UserRepository>;
  
  beforeEach(() => {
    mockRepository = mock<UserRepository>();
    userService = new UserService(mockRepository);
  });
  
  describe('createUser', () => {
    it('should create user with valid data', async () => {
      // Arrange
      const userData: CreateUserDto = {
        email: 'test@example.com',
        name: 'Test User',
        password: 'SecurePassword123!'
      };
      
      const expectedUser: User = {
        id: 'user-123',
        email: userData.email,
        name: userData.name,
        createdAt: new Date()
      };
      
      mockRepository.create.mockResolvedValue(expectedUser);
      
      // Act
      const result = await userService.createUser(userData);
      
      // Assert
      expect(result).toEqual(expectedUser);
      expect(mockRepository.create).toHaveBeenCalledWith({
        email: userData.email,
        name: userData.name,
        passwordHash: expect.any(String)
      });
    });
    
    it('should throw error for invalid email', async () => {
      // Arrange
      const invalidUserData = {
        email: 'invalid-email',
        name: 'Test User',
        password: 'SecurePassword123!'
      };
      
      // Act & Assert
      await expect(userService.createUser(invalidUserData))
        .rejects
        .toThrow('Invalid email format');
      
      expect(mockRepository.create).not.toHaveBeenCalled();
    });
  });
});

// Implementation (après tests)
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}
  
  async createUser(userData: CreateUserDto): Promise<User> {
    // Validation
    if (!this.isValidEmail(userData.email)) {
      throw new Error('Invalid email format');
    }
    
    // Hash password
    const passwordHash = await this.hashPassword(userData.password);
    
    // Create user
    return this.userRepository.create({
      email: userData.email,
      name: userData.name,
      passwordHash
    });
  }
  
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
  
  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }
}
```

### BDD avec Cucumber et TypeScript

#### Feature Files
```gherkin
# features/user-management.feature
Feature: User Management
  As a system administrator
  I want to manage users
  So that I can control access to the application

  Background:
    Given the application is running
    And the database is clean

  Scenario: Create a new user with valid data
    Given I have valid user data:
      | email           | name      | role  |
      | john@example.com| John Doe  | USER  |
    When I create a new user
    Then the user should be created successfully
    And the user should receive a welcome email
    And the user should be stored in the database

  Scenario: Reject user creation with invalid email
    Given I have user data with invalid email "invalid-email"
    When I attempt to create a new user
    Then the creation should fail
    And I should receive an error message "Invalid email format"
    And no user should be created
```

#### Step Definitions
```typescript
// features/step-definitions/user-management.steps.ts
import { Given, When, Then, Before } from '@cucumber/cucumber';
import { expect } from 'vitest';

export class UserManagementSteps {
  private userData: CreateUserDto;
  private result: any;
  private error: Error | null = null;
  
  constructor(
    private userService: UserService,
    private emailService: EmailService,
    private database: TestDatabase
  ) {}
  
  @Before()
  async cleanDatabase() {
    await this.database.clean();
  }
  
  @Given('I have valid user data:')
  async givenValidUserData(dataTable: any) {
    const data = dataTable.hashes()[0];
    this.userData = {
      email: data.email,
      name: data.name,
      role: data.role,
      password: 'SecurePassword123!'
    };
  }
  
  @Given('I have user data with invalid email {string}')
  async givenInvalidEmail(email: string) {
    this.userData = {
      email,
      name: 'Test User',
      role: 'USER',
      password: 'SecurePassword123!'
    };
  }
  
  @When('I create a new user')
  @When('I attempt to create a new user')
  async whenCreateUser() {
    try {
      this.result = await this.userService.createUser(this.userData);
      this.error = null;
    } catch (error) {
      this.error = error as Error;
      this.result = null;
    }
  }
  
  @Then('the user should be created successfully')
  async thenUserCreatedSuccessfully() {
    expect(this.error).toBeNull();
    expect(this.result).toBeDefined();
    expect(this.result.email).toBe(this.userData.email);
  }
  
  @Then('the creation should fail')
  async thenCreationShouldFail() {
    expect(this.error).toBeDefined();
    expect(this.result).toBeNull();
  }
  
  @Then('I should receive an error message {string}')
  async thenErrorMessage(expectedMessage: string) {
    expect(this.error?.message).toBe(expectedMessage);
  }
  
  @Then('the user should receive a welcome email')
  async thenWelcomeEmailSent() {
    expect(this.emailService.sendWelcomeEmail)
      .toHaveBeenCalledWith(this.userData.email);
  }
}
```

### Integration Testing

#### API Integration Tests
```typescript
// tests/integration/user-api.test.ts
describe('User API Integration', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;
  
  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    
    app = moduleFixture.createNestApplication();
    userRepository = app.get(getRepositoryToken(User));
    await app.init();
  });
  
  beforeEach(async () => {
    await userRepository.clear();
  });
  
  afterAll(async () => {
    await app.close();
  });
  
  describe('POST /users', () => {
    it('should create user and return 201', async () => {
      const createUserDto = {
        email: 'test@example.com',
        name: 'Test User',
        password: 'SecurePassword123!'
      };
      
      const response = await request(app.getHttpServer())
        .post('/users')
        .send(createUserDto)
        .expect(201);
      
      expect(response.body).toMatchObject({
        email: createUserDto.email,
        name: createUserDto.name,
        id: expect.any(String)
      });
      
      expect(response.body.password).toBeUndefined();
      
      // Verify in database
      const userInDb = await userRepository.findOne({ 
        where: { email: createUserDto.email } 
      });
      expect(userInDb).toBeDefined();
    });
    
    it('should return 400 for invalid data', async () => {
      const invalidData = {
        email: 'invalid-email',
        name: '',
        password: '123'
      };
      
      const response = await request(app.getHttpServer())
        .post('/users')
        .send(invalidData)
        .expect(400);
      
      expect(response.body.message).toContain('validation failed');
    });
  });
});
```

### Property-Based Testing

#### Using fast-check
```typescript
import fc from 'fast-check';

describe('Email validation', () => {
  it('should validate email format correctly', () => {
    fc.assert(
      fc.property(
        fc.emailAddress(),
        (email) => {
          expect(isValidEmail(email)).toBe(true);
        }
      )
    );
  });
  
  it('should reject invalid email formats', () => {
    const invalidEmailArbitrary = fc.string().filter(s => 
      !s.includes('@') || 
      !s.includes('.') || 
      s.length < 5
    );
    
    fc.assert(
      fc.property(
        invalidEmailArbitrary,
        (invalidEmail) => {
          expect(isValidEmail(invalidEmail)).toBe(false);
        }
      )
    );
  });
});

describe('Password strength', () => {
  it('should enforce password complexity', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 12 })
          .filter(s => /[A-Z]/.test(s))
          .filter(s => /[a-z]/.test(s))
          .filter(s => /\d/.test(s))
          .filter(s => /[!@#$%^&*]/.test(s)),
        (strongPassword) => {
          expect(validatePasswordStrength(strongPassword).isStrong).toBe(true);
        }
      )
    );
  });
});
```

---

## Conclusion et Roadmap 2025

### Tendances Clés Identifiées

1. **AI-Powered Development** : Outils d'IA pour refactoring, documentation et tests
2. **Type Safety** : Adoption massive de TypeScript (75%+ des projets enterprise)
3. **Performance Focus** : Outils comme Vitest pour des cycles de développement plus rapides
4. **Security by Design** : Intégration de la sécurité dès la conception
5. **Event-Driven Architecture** : Scalabilité et résilience avec CQRS/Event Sourcing

### Recommandations d'Implementation

#### Stack Technologique Recommandée 2025
```typescript
// Modern TypeScript Stack
const recommendedStack = {
  backend: {
    framework: 'NestJS',
    testing: 'Vitest + Supertest',
    database: 'PostgreSQL + Prisma',
    caching: 'Redis',
    monitoring: 'OpenTelemetry + Grafana'
  },
  frontend: {
    framework: 'Vue.js 3 + Composition API',
    testing: 'Vitest + Vue Test Utils',
    bundler: 'Vite',
    ui: 'Tailwind CSS + Headless UI'
  },
  tooling: {
    linting: 'ESLint + TypeScript ESLint',
    formatting: 'Prettier',
    quality: 'SonarQube',
    docs: 'TypeDoc + Swagger',
    cicd: 'GitHub Actions'
  }
};
```

#### Métriques de Succès
- **Couverture de code** : > 80%
- **Complexité cyclomatique** : < 10
- **Temps de build** : < 2 minutes
- **Temps de tests** : < 30 secondes
- **Déploiement** : < 5 minutes

### Prochaines Étapes

1. **Évaluation actuelle** avec les outils de métriques présentés
2. **Migration progressive** vers les technologies recommandées
3. **Formation équipe** sur les nouveaux patterns et outils
4. **Automatisation** des quality gates et CI/CD
5. **Monitoring continu** des métriques de qualité

### Ressources et Formation

#### Liens Utiles
- [Clean Architecture TypeScript](https://github.com/gsaaraujo/DDD-Clean-Architecture-backend)
- [NestJS Documentation](https://docs.nestjs.com/)
- [Vue.js 3 Guide](https://vuejs.org/guide/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vitest Documentation](https://vitest.dev/)

Cette synthèse représente l'état de l'art des bonnes pratiques de développement logiciel en 2025, avec un focus sur TypeScript, les architectures modernes et l'automatisation de la qualité.