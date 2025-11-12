# Development Guide

This guide covers the development workflow, architecture decisions, and best practices for the Task Management Foundation API.

## 🏗️ Architecture Overview

### Design Principles

1. **Modular Architecture**: Each feature is organized into separate modules with clear boundaries
2. **Dependency Injection**: Leveraging NestJS's built-in DI container for loose coupling
3. **Type Safety**: Comprehensive TypeScript usage with strict type checking
4. **Database First**: Schema-driven development with Prisma migrations
5. **Error Handling**: Consistent error responses with proper HTTP status codes
6. **Testing**: Test-driven development with high coverage requirements

### Layer Structure

```
┌─────────────────────────────────────┐
│           Controllers               │  ← HTTP Layer
├─────────────────────────────────────┤
│            Services                 │  ← Business Logic
├─────────────────────────────────────┤
│            Repositories             │  ← Data Access (Prisma)
├─────────────────────────────────────┤
│            Database                 │  ← PostgreSQL
└─────────────────────────────────────┘
```

### Module Organization

Each feature module follows this structure:

```
feature/
├── feature.controller.ts    # HTTP endpoints
├── feature.service.ts       # Business logic
├── feature.module.ts        # Module definition
├── dto/                     # Data transfer objects
│   ├── create-feature.dto.ts
│   └── update-feature.dto.ts
└── entities/                # Database entities (if needed)
    └── feature.entity.ts
```

## 🔧 Development Workflow

### 1. Feature Development

#### Planning Phase

1. **Define Requirements**: Clear acceptance criteria
2. **Design API**: RESTful endpoints with proper HTTP methods
3. **Database Schema**: Plan data model changes
4. **Testing Strategy**: Unit and integration test scenarios

#### Implementation Phase

1. **Database Changes**

   ```bash
   # Create migration
   pnpm run db:migrate

   # Update Prisma schema
   # Run migration
   ```

2. **Create Module Structure**

   ```bash
   # Generate module (if using NestJS CLI)
   nest generate module features/new-feature
   nest generate controller features/new-feature
   nest generate service features/new-feature
   ```

3. **Implement DTOs**

   ```typescript
   // create-feature.dto.ts
   import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
   import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

   export class CreateFeatureDto {
     @ApiProperty({ description: 'Feature name' })
     @IsString()
     @IsNotEmpty()
     name: string;

     @ApiPropertyOptional({ description: 'Feature description' })
     @IsString()
     @IsOptional()
     description?: string;
   }
   ```

4. **Implement Service**

   ```typescript
   @Injectable()
   export class FeatureService {
     constructor(private prisma: PrismaService) {}

     async create(createFeatureDto: CreateFeatureDto) {
       return this.prisma.feature.create({
         data: createFeatureDto,
       });
     }
   }
   ```

5. **Implement Controller**

   ```typescript
   @Controller('features')
   @ApiTags('features')
   export class FeatureController {
     constructor(private readonly featureService: FeatureService) {}

     @Post()
     @ApiOperation({ summary: 'Create a new feature' })
     create(@Body() createFeatureDto: CreateFeatureDto) {
       return this.featureService.create(createFeatureDto);
     }
   }
   ```

6. **Write Tests**
   ```typescript
   describe('FeatureService', () => {
     it('should create a feature', async () => {
       const createDto = { name: 'Test Feature' };
       const result = await service.create(createDto);
       expect(result).toMatchObject(createDto);
     });
   });
   ```

### 2. Testing Strategy

#### Unit Tests

- **Service Logic**: Test business logic in isolation
- **Controller Logic**: Test HTTP layer without database
- **Utility Functions**: Test pure functions

```typescript
// Example unit test
describe('UserService', () => {
  let service: UserService;
  let mockPrisma: jest.Mocked<PrismaService>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    mockPrisma = module.get(PrismaService);
  });

  it('should create a user', async () => {
    const createUserDto = { email: 'test@example.com', name: 'Test' };
    const expectedUser = { id: '1', ...createUserDto };

    mockPrisma.user.create.mockResolvedValue(expectedUser);

    const result = await service.create(createUserDto);

    expect(mockPrisma.user.create).toHaveBeenCalledWith({
      data: createUserDto,
    });
    expect(result).toEqual(expectedUser);
  });
});
```

#### Integration Tests

- **API Endpoints**: Test complete request/response cycle
- **Database Operations**: Test with real database
- **Error Scenarios**: Test error handling

```typescript
// Example integration test
describe('Users (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    prisma = app.get(PrismaService);

    await app.init();
  });

  it('/users (POST)', () => {
    return request(app.getHttpServer())
      .post('/users')
      .send({ email: 'test@example.com', name: 'Test User' })
      .expect(201)
      .expect(res => {
        expect(res.body.email).toBe('test@example.com');
        expect(res.body.id).toBeDefined();
      });
  });
});
```

### 3. Code Quality Standards

#### TypeScript Configuration

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

#### ESLint Rules

- No `any` types (use `unknown` or proper types)
- Consistent naming conventions
- Prefer arrow functions
- No unused variables/imports
- Proper error handling

#### Prettier Configuration

- Single quotes
- Trailing commas
- 2-space indentation
- 80 character line length

### 4. Database Development

#### Schema Design Principles

1. **Normalization**: Avoid data duplication
2. **Indexing**: Add indexes for frequently queried fields
3. **Constraints**: Use database constraints for data integrity
4. **Naming**: Consistent naming conventions

#### Migration Best Practices

```typescript
// Good migration example
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("users")
  @@index([email])
}
```

#### Seeding Strategy

```typescript
// Development seed data
async function seed() {
  const users = [
    { email: 'admin@example.com', name: 'Admin User' },
    { email: 'user@example.com', name: 'Regular User' },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user,
    });
  }
}
```

### 5. Error Handling Patterns

#### Custom Exceptions

```typescript
export class UserNotFoundException extends NotFoundException {
  constructor(id: string) {
    super(`User with ID ${id} not found`);
  }
}

export class ValidationException extends BadRequestException {
  constructor(field: string, value: unknown, reason: string) {
    super(`Validation failed for field '${field}': ${reason}`);
  }
}
```

#### Service Error Handling

```typescript
async findOne(id: string): Promise<User> {
  const user = await this.prisma.user.findUnique({
    where: { id },
  });

  if (!user) {
    throw new UserNotFoundException(id);
  }

  return user;
}
```

### 6. Logging Strategy

#### Structured Logging

```typescript
@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  async create(createUserDto: CreateUserDto): Promise<User> {
    this.logger.debug(`Creating user with email: ${createUserDto.email}`);

    try {
      const user = await this.prisma.user.create({
        data: createUserDto,
      });

      this.logger.log(`User created successfully with ID: ${user.id}`);
      return user;
    } catch (error) {
      this.logger.error(`Failed to create user: ${error.message}`);
      throw error;
    }
  }
}
```

#### Request Logging

```typescript
// Automatic request/response logging via Pino
LoggerModule.forRoot({
  pinoHttp: {
    transport: {
      target: 'pino-pretty',
      options: {
        singleLine: true,
        colorize: true,
      },
    },
  },
});
```

## 📝 Best Practices

### 1. API Design

#### RESTful Conventions

- Use HTTP methods correctly (GET, POST, PUT, DELETE)
- Use proper HTTP status codes
- Include meaningful error messages
- Implement pagination for list endpoints

#### Swagger Documentation

```typescript
@ApiOperation({
  summary: 'Create a new user',
  description: 'Creates a new user with the provided information'
})
@ApiResponse({
  status: 201,
  description: 'User created successfully',
  type: User
})
@ApiResponse({
  status: 400,
  description: 'Invalid input data'
})
@Post()
create(@Body() createUserDto: CreateUserDto) {
  return this.userService.create(createUserDto);
}
```

### 2. Security Considerations

#### Input Validation

```typescript
export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  @Transform(({ value }) => value?.toLowerCase()?.trim())
  email: string;

  @IsString()
  @IsOptional()
  @Length(2, 50)
  @Transform(({ value }) => value?.trim())
  name?: string;
}
```

#### SQL Injection Prevention

- Always use Prisma ORM (parameterized queries)
- Never concatenate user input into raw SQL
- Validate and sanitize all inputs

### 3. Performance Optimization

#### Database Queries

```typescript
// Good: Efficient query with select
async findUsers(): Promise<User[]> {
  return this.prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      // Don't select unnecessary fields
    },
    orderBy: { createdAt: 'desc' },
    take: 100, // Limit results
  });
}

// Bad: N+1 query problem
async getUsersWithPosts(): Promise<UserWithPosts[]> {
  const users = await this.prisma.user.findMany();

  // This creates N additional queries!
  for (const user of users) {
    user.posts = await this.prisma.post.findMany({
      where: { userId: user.id },
    });
  }

  return users;
}

// Good: Single query with include
async getUsersWithPosts(): Promise<UserWithPosts[]> {
  return this.prisma.user.findMany({
    include: {
      posts: true,
    },
  });
}
```

#### Caching Strategy

```typescript
// Future implementation with Redis
@Injectable()
export class UserService {
  constructor(
    private prisma: PrismaService,
    private cacheService: CacheService,
  ) {}

  async findOne(id: string): Promise<User> {
    const cacheKey = `user:${id}`;
    const cached = await this.cacheService.get(cacheKey);

    if (cached) {
      return cached;
    }

    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (user) {
      await this.cacheService.set(cacheKey, user, 300); // 5 minutes
    }

    return user;
  }
}
```

### 4. Environment Management

#### Configuration Service

```typescript
@Injectable()
export class ConfigService {
  get databaseUrl(): string {
    return this.get('DATABASE_URL');
  }

  get port(): number {
    return parseInt(this.get('PORT'), 10);
  }

  private get(key: string): string {
    const value = process.env[key];
    if (!value) {
      throw new Error(`Environment variable ${key} is not set`);
    }
    return value;
  }
}
```

#### Environment-Specific Settings

```typescript
export default () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  database: {
    url: process.env.DATABASE_URL,
    logging: process.env.NODE_ENV === 'development',
  },
  cors: {
    origin:
      process.env.NODE_ENV === 'production'
        ? process.env.CORS_ORIGIN?.split(',')
        : '*',
  },
  cache: {
    ttl: process.env.NODE_ENV === 'production' ? 300 : 60,
  },
});
```

## 🚀 Deployment Considerations

### Production Build

```bash
# Build optimized production bundle
pnpm run build:prod

# Run production server
NODE_ENV=production pnpm run start:prod
```

### Health Checks

```typescript
@Controller('health')
export class HealthController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async check(): Promise<HealthStatus> {
    const checks = {
      database: await this.checkDatabase(),
      memory: this.checkMemory(),
      uptime: process.uptime(),
    };

    return {
      status: Object.values(checks).every(Boolean) ? 'ok' : 'error',
      timestamp: new Date().toISOString(),
      checks,
    };
  }

  private async checkDatabase(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}
```

### Monitoring and Observability

```typescript
// Request metrics
app.use((req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    metrics.httpRequestDuration.observe(duration);
    metrics.httpRequestsTotal.inc({
      method: req.method,
      status: res.statusCode,
    });
  });

  next();
});
```

## 📚 Additional Resources

### Development Workflow Integration

For comprehensive workflow testing and API integration, see:

- **[API Testing Guide](./api-testing-guide.md)**: Complete guide for testing APIs with cURL, Postman, and automated tools
- **[Troubleshooting Guide](./troubleshooting-guide.md)**: Solutions for common development issues and debugging strategies
- **[Development Setup Checklist](./development-setup-checklist.md)**: Step-by-step verification checklist for new environments

### Scripts and Automation

- **Setup Validation**: Run `./scripts/validate-setup.sh` for automated environment validation
- **API Testing**: Use `./test/api-testing/curl-tests.sh` for quick API verification
- **Workflow Testing**: Execute `./test-workflow.sh` for end-to-end workflow validation

### Testing Tools Integration

- **Postman Collections**: Import `./test/api-testing/postman-collection.json` for interactive testing
- **Environment Setup**: Use `./test/api-testing/postman-environment.json` for Postman environment variables
- **Automated Validation**: Run `./test/api-testing/validate-api-tools.sh` for comprehensive API tool testing

This development guide provides the foundation for building scalable, maintainable features while following established patterns and best practices. The additional resources above ensure smooth development workflow integration and comprehensive testing capabilities.
