import { User } from '@prisma/client';
import { CreateUserDto } from '../../src/users/dto/create-user.dto';
import { UpdateUserDto } from '../../src/users/dto/update-user.dto';

/**
 * Test data factory for creating test users and other test entities
 */
export class TestDataFactory {
  /**
   * Create a valid CreateUserDto for testing
   */
  static createUserDto(overrides: Partial<CreateUserDto> = {}): CreateUserDto {
    return {
      email: 'test@example.com',
      name: 'Test User',
      ...overrides,
    };
  }

  /**
   * Create a valid UpdateUserDto for testing
   */
  static updateUserDto(overrides: Partial<UpdateUserDto> = {}): UpdateUserDto {
    return {
      email: 'updated@example.com',
      name: 'Updated User',
      ...overrides,
    };
  }

  /**
   * Create multiple CreateUserDto objects for testing
   */
  static createMultipleUserDtos(count: number): CreateUserDto[] {
    return Array.from({ length: count }, (_, index) => ({
      email: `user${index + 1}@example.com`,
      name: `Test User ${index + 1}`,
    }));
  }

  /**
   * Create a mock User object (as would be returned from database)
   */
  static createMockUser(overrides: Partial<User> = {}): User {
    const now = new Date();
    return {
      id: 'test-user-id-123',
      email: 'test@example.com',
      name: 'Test User',
      createdAt: now,
      updatedAt: now,
      ...overrides,
    };
  }

  /**
   * Create multiple mock User objects
   */
  static createMockUsers(count: number): User[] {
    return Array.from({ length: count }, (_, index) => {
      const now = new Date();
      return {
        id: `test-user-id-${index + 1}`,
        email: `user${index + 1}@example.com`,
        name: `Test User ${index + 1}`,
        createdAt: now,
        updatedAt: now,
      };
    });
  }

  /**
   * Generate a unique email for testing
   */
  static generateUniqueEmail(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `test-${timestamp}-${random}@example.com`;
  }

  /**
   * Generate invalid data for negative testing
   */
  static getInvalidUserData() {
    return {
      invalidEmail: {
        email: 'invalid-email',
        name: 'Test User',
      },
      emptyEmail: {
        email: '',
        name: 'Test User',
      },
      missingEmail: {
        name: 'Test User',
      },
      tooLongName: {
        email: 'test@example.com',
        name: 'a'.repeat(101), // Exceeds 100 character limit
      },
      invalidNameType: {
        email: 'test@example.com',
        name: 123, // Should be string
      },
    };
  }

  /**
   * Create health check response data for testing
   */
  static createHealthResponse(
    overrides: Partial<{ status: string; timestamp: string }> = {},
  ) {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      ...overrides,
    };
  }

  /**
   * Create API error response for testing
   */
  static createErrorResponse(
    statusCode: number,
    message: string | string[],
    error?: string,
    path?: string,
    method?: string,
  ) {
    return {
      statusCode,
      timestamp: new Date().toISOString(),
      path: path || '/test',
      method: method || 'GET',
      message,
      error: error || 'Test Error',
    };
  }

  /**
   * Create configuration object for testing
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static createTestConfig(overrides: Record<string, any> = {}) {
    return {
      port: 3000,
      database: {
        url: 'postgresql://test:test@localhost:5432/test_db',
      },
      cors: {
        origin: 'http://localhost:3000',
      },
      jwt: {
        secret: 'test-secret',
        expiresIn: '24h',
      },
      app: {
        name: 'Test API',
        version: '1.0.0',
        environment: 'test',
      },
      ...overrides,
    };
  }
}

/**
 * Common test utilities
 */
export class TestUtils {
  /**
   * Wait for a specified amount of time (useful for async operations)
   */
  static async wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Generate a random string of specified length
   */
  static randomString(length: number): string {
    const charset =
      'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return result;
  }

  /**
   * Create a test email with random component
   */
  static randomEmail(): string {
    return `test-${this.randomString(8)}@example.com`;
  }

  /**
   * Assert that an object contains expected properties
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static expectUserProperties(user: any): void {
    expect(user).toBeDefined();
    expect(user.id).toBeDefined();
    expect(typeof user.id).toBe('string');
    expect(user.email).toBeDefined();
    expect(typeof user.email).toBe('string');
    expect(user.createdAt).toBeDefined();
    expect(user.updatedAt).toBeDefined();
    // name is optional, but if present should be string or null
    if (user.name !== null && user.name !== undefined) {
      expect(typeof user.name).toBe('string');
    }
  }

  /**
   * Assert that an array contains valid user objects
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static expectUserArray(users: any[]): void {
    expect(Array.isArray(users)).toBe(true);
    users.forEach(user => this.expectUserProperties(user));
  }

  /**
   * Create a standardized error matcher for testing
   */
  static expectErrorResponse(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    response: any,
    statusCode: number,
    message?: string,
  ): void {
    expect(response.statusCode).toBe(statusCode);
    expect(response.message).toBeDefined();
    expect(response.error).toBeDefined();

    if (message) {
      expect(response.message).toContain(message);
    }
  }

  /**
   * Expect health response format
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static expectHealthResponse(response: any): void {
    expect(response).toBeDefined();
    expect(response.status).toBeDefined();
    expect(typeof response.status).toBe('string');
    expect(response.timestamp).toBeDefined();
    expect(typeof response.timestamp).toBe('string');
    expect(() => new Date(response.timestamp)).not.toThrow();
  }

  /**
   * Create a mock HTTP context for testing
   */
  static createMockHttpContext(path = '/test', method = 'GET') {
    return {
      req: {
        url: path,
        method,
        headers: { 'content-type': 'application/json' },
        body: {},
      },
      res: {
        statusCode: 200,
        headers: {},
      },
    };
  }

  /**
   * Generate performance test data
   */
  static createPerformanceTestData(count: number) {
    const startTime = performance.now();
    const data = Array.from({ length: count }, (_, i) => ({
      id: `perf-test-${i}`,
      email: `perf-user-${i}@example.com`,
      name: `Performance Test User ${i}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
    const endTime = performance.now();

    return {
      data,
      generationTime: endTime - startTime,
      count,
    };
  }
}

/**
 * Test database seeding utilities
 */
export class TestSeeder {
  /**
   * Create a user in the test database using the provided prisma client
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static async createUser(prisma: any, userData: CreateUserDto): Promise<User> {
    return prisma.user.create({
      data: userData,
    });
  }

  /**
   * Create multiple users in the test database
   */
  static async createUsers(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    prisma: any,
    usersData: CreateUserDto[],
  ): Promise<User[]> {
    const users: User[] = [];
    for (const userData of usersData) {
      const user = await this.createUser(prisma, userData);
      users.push(user);
    }
    return users;
  }

  /**
   * Clean all users from the test database
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static async cleanUsers(prisma: any): Promise<void> {
    await prisma.user.deleteMany({});
  }

  /**
   * Seed the database with sample test data
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static async seedTestData(prisma: any): Promise<{ users: User[] }> {
    // Clean existing data
    await this.cleanUsers(prisma);

    // Create test users
    const usersData = TestDataFactory.createMultipleUserDtos(3);
    const users = await this.createUsers(prisma, usersData);

    return { users };
  }
}
