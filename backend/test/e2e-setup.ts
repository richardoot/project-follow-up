// E2E test setup for integration tests
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';

export class TestApplicationBuilder {
  private app: INestApplication;
  private module: TestingModule;

  static async create(): Promise<TestApplicationBuilder> {
    const builder = new TestApplicationBuilder();
    await builder.build();
    return builder;
  }

  private async build(): Promise<void> {
    this.module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          envFilePath: '.env.test',
          isGlobal: true,
        }),
        AppModule,
      ],
    }).compile();

    this.app = this.module.createNestApplication();

    // Apply same configuration as main.ts
    this.app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    this.app.useGlobalFilters(new HttpExceptionFilter());
    this.app.setGlobalPrefix('api');

    await this.app.init();
  }

  getApp(): INestApplication {
    return this.app;
  }

  getPrisma(): PrismaService {
    return this.module.get<PrismaService>(PrismaService);
  }

  async close(): Promise<void> {
    if (this.app) {
      await this.app.close();
    }
  }
}

/**
 * Database utilities for testing
 */
export class TestDatabaseManager {
  constructor(private prisma: PrismaService) {}

  /**
   * Clean all test data from database
   */
  async cleanup(): Promise<void> {
    await this.prisma.user.deleteMany({});
  }

  /**
   * Setup test database state
   */
  async setup(): Promise<void> {
    await this.cleanup();
    // Add any initial test data setup here
  }

  /**
   * Disconnect from database
   */
  async disconnect(): Promise<void> {
    await this.prisma.$disconnect();
  }
}

/**
 * Mock services for isolated testing
 */
export class MockServiceProvider {
  static createMockPrismaService() {
    return {
      user: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        deleteMany: jest.fn(),
      },
      $disconnect: jest.fn(),
    };
  }

  static createMockLogger() {
    return {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
      verbose: jest.fn(),
    };
  }

  static createMockConfigService() {
    return {
      get: jest.fn().mockImplementation((key: string) => {
        const config = {
          'database.url': 'postgresql://test:test@localhost:5432/test_db',
          port: 3000,
          'cors.origin': '*',
          'jwt.secret': 'test-secret',
          'jwt.expiresIn': '24h',
          'app.name': 'Test API',
          'app.version': '1.0.0',
          'app.environment': 'test',
        };
        return config[key as keyof typeof config];
      }),
    };
  }
}

/**
 * Test timing utilities
 */
export class TestTiming {
  static async wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  static async withTimeout<T>(
    promise: Promise<T>,
    timeoutMs: number,
    timeoutMessage = 'Operation timed out',
  ): Promise<T> {
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs),
    );

    return Promise.race([promise, timeout]);
  }

  static async measureTime<T>(
    operation: () => Promise<T>,
  ): Promise<{ result: T; duration: number }> {
    const start = performance.now();
    const result = await operation();
    const end = performance.now();
    return { result, duration: end - start };
  }
}

/**
 * Global test configuration
 */
export const TEST_CONFIG = {
  timeouts: {
    unit: 5000,
    integration: 30000,
    database: 10000,
  },
  performance: {
    maxResponseTime: 1000,
    maxSetupTime: 5000,
  },
  database: {
    maxConnections: 10,
    connectionTimeout: 5000,
  },
};

// Global test timeout
jest.setTimeout(TEST_CONFIG.timeouts.integration);

// Suppress console logs during tests unless VERBOSE_TESTS is set
if (!process.env.VERBOSE_TESTS) {
  global.console = {
    ...console,
    log: jest.fn(),
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  };
}
