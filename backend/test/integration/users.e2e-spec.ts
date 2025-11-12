import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { PrismaService } from '../../src/prisma/prisma.service';
import { TestDataFactory, TestUtils, TestSeeder } from '../fixtures/test-data';
import { HttpExceptionFilter } from '../../src/common/filters/http-exception.filter';

describe('Users (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          envFilePath: '.env.test',
          isGlobal: true,
        }),
        AppModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Apply same configuration as main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    app.useGlobalFilters(new HttpExceptionFilter());
    app.setGlobalPrefix('api');

    await app.init();

    prisma = app.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  beforeEach(async () => {
    // Clean database before each test
    await TestSeeder.cleanUsers(prisma);
  });

  describe('POST /api/users', () => {
    it('should create a new user with valid data', async () => {
      // Arrange
      const createUserDto = TestDataFactory.createUserDto({
        email: TestUtils.randomEmail(),
        name: 'John Doe',
      });

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/users')
        .send(createUserDto)
        .expect(201);

      TestUtils.expectUserProperties(response.body);
      expect(response.body.email).toBe(createUserDto.email);
      expect(response.body.name).toBe(createUserDto.name);
      expect(response.body.id).toBeDefined();
      expect(response.body.createdAt).toBeDefined();
      expect(response.body.updatedAt).toBeDefined();
    });

    it('should create a user without name (optional field)', async () => {
      // Arrange
      const createUserDto = {
        email: TestUtils.randomEmail(),
      };

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/users')
        .send(createUserDto)
        .expect(201);

      TestUtils.expectUserProperties(response.body);
      expect(response.body.email).toBe(createUserDto.email);
      expect(response.body.name).toBeNull();
    });

    it('should return 400 for invalid email format', async () => {
      // Arrange
      const invalidData = TestDataFactory.getInvalidUserData().invalidEmail;

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/users')
        .send(invalidData)
        .expect(400);

      TestUtils.expectErrorResponse(response.body, 400);
      expect(response.body.message).toContain(
        'Email must be a valid email address',
      );
    });

    it('should return 400 for missing required email', async () => {
      // Arrange
      const invalidData = TestDataFactory.getInvalidUserData().missingEmail;

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/users')
        .send(invalidData)
        .expect(400);

      TestUtils.expectErrorResponse(response.body, 400);
      expect(response.body.message).toContain('Email is required');
    });

    it('should return 400 for empty email', async () => {
      // Arrange
      const invalidData = TestDataFactory.getInvalidUserData().emptyEmail;

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/users')
        .send(invalidData)
        .expect(400);

      TestUtils.expectErrorResponse(response.body, 400);
    });

    it('should return 400 for name exceeding maximum length', async () => {
      // Arrange
      const invalidData = TestDataFactory.getInvalidUserData().tooLongName;

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/users')
        .send(invalidData)
        .expect(400);

      TestUtils.expectErrorResponse(response.body, 400);
      expect(response.body.message).toContain(
        'Name must be less than 100 characters',
      );
    });

    it('should return 409 for duplicate email', async () => {
      // Arrange
      const createUserDto = TestDataFactory.createUserDto({
        email: 'duplicate@example.com',
      });

      // First user creation should succeed
      await request(app.getHttpServer())
        .post('/api/users')
        .send(createUserDto)
        .expect(201);

      // Act & Assert - Second user with same email should fail
      const response = await request(app.getHttpServer())
        .post('/api/users')
        .send(createUserDto)
        .expect(409);

      TestUtils.expectErrorResponse(response.body, 409);
    });

    it('should reject additional properties not in DTO', async () => {
      // Arrange
      const invalidData = {
        email: TestUtils.randomEmail(),
        name: 'Test User',
        unauthorizedField: 'should be rejected',
      };

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/users')
        .send(invalidData)
        .expect(400);

      TestUtils.expectErrorResponse(response.body, 400);
      expect(response.body.message).toContain(
        'property unauthorizedField should not exist',
      );
    });
  });

  describe('GET /api/users', () => {
    it('should return empty array when no users exist', async () => {
      // Act & Assert
      const response = await request(app.getHttpServer())
        .get('/api/users')
        .expect(200);

      expect(response.body).toEqual([]);
    });

    it('should return all users when they exist', async () => {
      // Arrange
      const testData = await TestSeeder.seedTestData(prisma);

      // Act & Assert
      const response = await request(app.getHttpServer())
        .get('/api/users')
        .expect(200);

      TestUtils.expectUserArray(response.body);
      expect(response.body).toHaveLength(testData.users.length);

      // Verify users are returned in descending order by createdAt
      for (let i = 0; i < response.body.length - 1; i++) {
        const currentDate = new Date(response.body[i].createdAt);
        const nextDate = new Date(response.body[i + 1].createdAt);
        expect(currentDate.getTime()).toBeGreaterThanOrEqual(
          nextDate.getTime(),
        );
      }
    });

    it('should return users with all required properties', async () => {
      // Arrange
      await TestSeeder.createUser(
        prisma,
        TestDataFactory.createUserDto({
          email: TestUtils.randomEmail(),
          name: 'Test User',
        }),
      );

      // Act & Assert
      const response = await request(app.getHttpServer())
        .get('/api/users')
        .expect(200);

      expect(response.body).toHaveLength(1);
      TestUtils.expectUserProperties(response.body[0]);
    });
  });

  describe('GET /api/users/:id', () => {
    it('should return a user by valid ID', async () => {
      // Arrange
      const createdUser = await TestSeeder.createUser(
        prisma,
        TestDataFactory.createUserDto({
          email: TestUtils.randomEmail(),
          name: 'Test User',
        }),
      );

      // Act & Assert
      const response = await request(app.getHttpServer())
        .get(`/api/users/${createdUser.id}`)
        .expect(200);

      TestUtils.expectUserProperties(response.body);
      expect(response.body.id).toBe(createdUser.id);
      expect(response.body.email).toBe(createdUser.email);
      expect(response.body.name).toBe(createdUser.name);
    });

    it('should return 404 for non-existent user ID', async () => {
      // Act & Assert
      const response = await request(app.getHttpServer())
        .get('/api/users/non-existent-id')
        .expect(404);

      TestUtils.expectErrorResponse(response.body, 404);
      expect(response.body.message).toContain(
        'User with ID non-existent-id not found',
      );
    });

    it('should handle invalid ID format gracefully', async () => {
      // Act & Assert
      const response = await request(app.getHttpServer())
        .get('/api/users/invalid-id-format')
        .expect(404);

      TestUtils.expectErrorResponse(response.body, 404);
    });
  });

  describe('PUT /api/users/:id', () => {
    it('should update a user with valid data', async () => {
      // Arrange
      const createdUser = await TestSeeder.createUser(
        prisma,
        TestDataFactory.createUserDto({
          email: TestUtils.randomEmail(),
          name: 'Original Name',
        }),
      );

      const updateData = TestDataFactory.updateUserDto({
        email: TestUtils.randomEmail(),
        name: 'Updated Name',
      });

      // Act & Assert
      const response = await request(app.getHttpServer())
        .put(`/api/users/${createdUser.id}`)
        .send(updateData)
        .expect(200);

      TestUtils.expectUserProperties(response.body);
      expect(response.body.id).toBe(createdUser.id);
      expect(response.body.email).toBe(updateData.email);
      expect(response.body.name).toBe(updateData.name);
      expect(new Date(response.body.updatedAt).getTime()).toBeGreaterThan(
        new Date(createdUser.updatedAt).getTime(),
      );
    });

    it('should update only provided fields (partial update)', async () => {
      // Arrange
      const createdUser = await TestSeeder.createUser(
        prisma,
        TestDataFactory.createUserDto({
          email: 'original@example.com',
          name: 'Original Name',
        }),
      );

      const partialUpdate = { name: 'Updated Name Only' };

      // Act & Assert
      const response = await request(app.getHttpServer())
        .put(`/api/users/${createdUser.id}`)
        .send(partialUpdate)
        .expect(200);

      TestUtils.expectUserProperties(response.body);
      expect(response.body.id).toBe(createdUser.id);
      expect(response.body.email).toBe(createdUser.email); // Should remain unchanged
      expect(response.body.name).toBe(partialUpdate.name);
    });

    it('should return 404 for non-existent user ID', async () => {
      // Arrange
      const updateData = TestDataFactory.updateUserDto();

      // Act & Assert
      const response = await request(app.getHttpServer())
        .put('/api/users/non-existent-id')
        .send(updateData)
        .expect(404);

      TestUtils.expectErrorResponse(response.body, 404);
      expect(response.body.message).toContain(
        'User with ID non-existent-id not found',
      );
    });

    it('should return 400 for invalid update data', async () => {
      // Arrange
      const createdUser = await TestSeeder.createUser(
        prisma,
        TestDataFactory.createUserDto(),
      );

      const invalidUpdate = TestDataFactory.getInvalidUserData().invalidEmail;

      // Act & Assert
      const response = await request(app.getHttpServer())
        .put(`/api/users/${createdUser.id}`)
        .send(invalidUpdate)
        .expect(400);

      TestUtils.expectErrorResponse(response.body, 400);
      expect(response.body.message).toContain(
        'Email must be a valid email address',
      );
    });

    it('should reject unauthorized fields in update', async () => {
      // Arrange
      const createdUser = await TestSeeder.createUser(
        prisma,
        TestDataFactory.createUserDto(),
      );

      const invalidUpdate = {
        name: 'Updated Name',
        unauthorizedField: 'should be rejected',
      };

      // Act & Assert
      const response = await request(app.getHttpServer())
        .put(`/api/users/${createdUser.id}`)
        .send(invalidUpdate)
        .expect(400);

      TestUtils.expectErrorResponse(response.body, 400);
      expect(response.body.message).toContain(
        'property unauthorizedField should not exist',
      );
    });
  });

  describe('DELETE /api/users/:id', () => {
    it('should delete a user successfully', async () => {
      // Arrange
      const createdUser = await TestSeeder.createUser(
        prisma,
        TestDataFactory.createUserDto({
          email: TestUtils.randomEmail(),
          name: 'User to Delete',
        }),
      );

      // Act & Assert
      const response = await request(app.getHttpServer())
        .delete(`/api/users/${createdUser.id}`)
        .expect(200);

      TestUtils.expectUserProperties(response.body);
      expect(response.body.id).toBe(createdUser.id);

      // Verify user is actually deleted
      await request(app.getHttpServer())
        .get(`/api/users/${createdUser.id}`)
        .expect(404);
    });

    it('should return 404 when trying to delete non-existent user', async () => {
      // Act & Assert
      const response = await request(app.getHttpServer())
        .delete('/api/users/non-existent-id')
        .expect(404);

      TestUtils.expectErrorResponse(response.body, 404);
      expect(response.body.message).toContain(
        'User with ID non-existent-id not found',
      );
    });

    it('should return the deleted user data', async () => {
      // Arrange
      const createdUser = await TestSeeder.createUser(
        prisma,
        TestDataFactory.createUserDto({
          email: TestUtils.randomEmail(),
          name: 'User to Delete',
        }),
      );

      // Act & Assert
      const response = await request(app.getHttpServer())
        .delete(`/api/users/${createdUser.id}`)
        .expect(200);

      // Verify response contains the deleted user's data
      expect(response.body.id).toBe(createdUser.id);
      expect(response.body.email).toBe(createdUser.email);
      expect(response.body.name).toBe(createdUser.name);
    });
  });

  describe('Error handling and edge cases', () => {
    it('should handle malformed request bodies gracefully', async () => {
      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/users')
        .send('invalid json')
        .set('Content-Type', 'application/json')
        .expect(400);

      TestUtils.expectErrorResponse(response.body, 400);
    });

    it('should handle missing Content-Type header for POST requests', async () => {
      // Arrange
      const validData = TestDataFactory.createUserDto();

      // Act & Assert
      await request(app.getHttpServer())
        .post('/api/users')
        .send(validData)
        .expect(201); // Should still work as supertest sets content-type automatically
    });

    it('should handle concurrent user creation with same email', async () => {
      // Arrange
      const createUserDto = TestDataFactory.createUserDto({
        email: 'concurrent@example.com',
      });

      // Act - Try to create two users with same email concurrently
      const requests = [
        request(app.getHttpServer()).post('/api/users').send(createUserDto),
        request(app.getHttpServer()).post('/api/users').send(createUserDto),
      ];

      const responses = await Promise.allSettled(requests);

      // Assert - One should succeed (201) and one should fail (409)
      const statusCodes = responses.map(result =>
        result.status === 'fulfilled' ? result.value.status : 500,
      );

      expect(statusCodes).toContain(201); // One successful creation
      expect(statusCodes).toContain(409); // One conflict
    });
  });

  describe('API endpoint consistency', () => {
    it('should maintain consistent response format across all endpoints', async () => {
      // Arrange
      const testData = await TestSeeder.seedTestData(prisma);
      const user = testData.users[0];

      // Act & Assert - Test each endpoint returns consistent user object format
      const getResponse = await request(app.getHttpServer())
        .get(`/api/users/${user.id}`)
        .expect(200);

      const updateResponse = await request(app.getHttpServer())
        .put(`/api/users/${user.id}`)
        .send({ name: 'Updated Name' })
        .expect(200);

      const deleteResponse = await request(app.getHttpServer())
        .delete(`/api/users/${user.id}`)
        .expect(200);

      // All responses should have the same structure
      [getResponse.body, updateResponse.body, deleteResponse.body].forEach(
        userObj => {
          TestUtils.expectUserProperties(userObj);
        },
      );
    });

    it('should handle OPTIONS requests for CORS preflight', async () => {
      // Act & Assert
      await request(app.getHttpServer()).options('/api/users').expect(200);
    });
  });
});
