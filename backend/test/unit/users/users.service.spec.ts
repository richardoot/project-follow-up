import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from '../../../src/users/users.service';
import { PrismaService } from '../../../src/prisma/prisma.service';
import { UserNotFoundException } from '../../../src/common/exceptions/user-not-found.exception';
import { TestDataFactory } from '../../fixtures/test-data';

describe('UsersService', () => {
  let service: UsersService;

  // Mock PrismaService
  const mockPrismaService = {
    user: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);

    // Spy on logger methods
    jest.spyOn(service['logger'], 'debug');
    jest.spyOn(service['logger'], 'log');
    jest.spyOn(service['logger'], 'warn');
    jest.spyOn(service['logger'], 'error');

    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('create', () => {
    it('should create a user successfully', async () => {
      // Arrange
      const createUserDto = TestDataFactory.createUserDto();
      const expectedUser = TestDataFactory.createMockUser(createUserDto);
      mockPrismaService.user.create.mockResolvedValue(expectedUser);

      // Act
      const result = await service.create(createUserDto);

      // Assert
      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: createUserDto,
      });
      expect(result).toEqual(expectedUser);
      expect(service['logger'].debug).toHaveBeenCalledWith(
        `Creating user with email: ${createUserDto.email}`,
      );
      expect(service['logger'].log).toHaveBeenCalledWith(
        `User created successfully with ID: ${expectedUser.id}`,
      );
    });

    it('should handle database errors during creation', async () => {
      // Arrange
      const createUserDto = TestDataFactory.createUserDto();
      const dbError = new Error('Database connection failed');
      mockPrismaService.user.create.mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.create(createUserDto)).rejects.toThrow(dbError);
      expect(service['logger'].error).toHaveBeenCalledWith(
        'Failed to create user: Database connection failed',
        expect.any(String),
      );
    });

    it('should handle duplicate email error', async () => {
      // Arrange
      const createUserDto = TestDataFactory.createUserDto();
      const duplicateError = new Error('Unique constraint failed');
      mockPrismaService.user.create.mockRejectedValue(duplicateError);

      // Act & Assert
      await expect(service.create(createUserDto)).rejects.toThrow(
        duplicateError,
      );
      expect(service['logger'].error).toHaveBeenCalledWith(
        'Failed to create user: Unique constraint failed',
        expect.any(String),
      );
    });

    it('should log debug information when creating user', async () => {
      // Arrange
      const createUserDto = TestDataFactory.createUserDto({
        email: 'test@example.com',
      });
      const expectedUser = TestDataFactory.createMockUser(createUserDto);
      mockPrismaService.user.create.mockResolvedValue(expectedUser);

      // Act
      await service.create(createUserDto);

      // Assert
      expect(service['logger'].debug).toHaveBeenCalledWith(
        'Creating user with email: test@example.com',
      );
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      // Arrange
      const expectedUsers = TestDataFactory.createMockUsers(3);
      mockPrismaService.user.findMany.mockResolvedValue(expectedUsers);

      // Act
      const result = await service.findAll();

      // Assert
      expect(mockPrismaService.user.findMany).toHaveBeenCalledWith({
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toEqual(expectedUsers);
      expect(service['logger'].debug).toHaveBeenCalledWith(
        'Fetching all users',
      );
      expect(service['logger'].debug).toHaveBeenCalledWith(
        `Found ${expectedUsers.length} users`,
      );
    });

    it('should return empty array when no users exist', async () => {
      // Arrange
      mockPrismaService.user.findMany.mockResolvedValue([]);

      // Act
      const result = await service.findAll();

      // Assert
      expect(result).toEqual([]);
      expect(service['logger'].debug).toHaveBeenCalledWith('Found 0 users');
    });

    it('should handle database errors during findAll', async () => {
      // Arrange
      const dbError = new Error('Database connection failed');
      mockPrismaService.user.findMany.mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.findAll()).rejects.toThrow(dbError);
      expect(service['logger'].error).toHaveBeenCalledWith(
        'Failed to fetch users: Database connection failed',
        expect.any(String),
      );
    });
  });

  describe('findOne', () => {
    it('should return a user when found', async () => {
      // Arrange
      const userId = 'test-user-id';
      const expectedUser = TestDataFactory.createMockUser({ id: userId });
      mockPrismaService.user.findUnique.mockResolvedValue(expectedUser);

      // Act
      const result = await service.findOne(userId);

      // Assert
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: userId },
      });
      expect(result).toEqual(expectedUser);
      expect(service['logger'].debug).toHaveBeenCalledWith(
        `Fetching user with ID: ${userId}`,
      );
      expect(service['logger'].debug).toHaveBeenCalledWith(
        `User found with ID: ${userId}`,
      );
    });

    it('should throw UserNotFoundException when user not found', async () => {
      // Arrange
      const userId = 'non-existent-id';
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      // Act & Assert
      await expect(service.findOne(userId)).rejects.toThrow(
        UserNotFoundException,
      );
      expect(service['logger'].warn).toHaveBeenCalledWith(
        `User not found with ID: ${userId}`,
      );
    });

    it('should handle database errors during findOne', async () => {
      // Arrange
      const userId = 'test-user-id';
      const dbError = new Error('Database connection failed');
      mockPrismaService.user.findUnique.mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.findOne(userId)).rejects.toThrow(dbError);
      expect(service['logger'].error).toHaveBeenCalledWith(
        'Failed to fetch user: Database connection failed',
        expect.any(String),
      );
    });

    it('should rethrow UserNotFoundException without logging error', async () => {
      // Arrange
      const userId = 'non-existent-id';
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      // Act & Assert
      await expect(service.findOne(userId)).rejects.toThrow(
        UserNotFoundException,
      );
      expect(service['logger'].error).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update a user successfully', async () => {
      // Arrange
      const userId = 'test-user-id';
      const updateUserDto = TestDataFactory.updateUserDto();
      const existingUser = TestDataFactory.createMockUser({ id: userId });
      const updatedUser = TestDataFactory.createMockUser({
        ...existingUser,
        ...updateUserDto,
      });

      mockPrismaService.user.findUnique.mockResolvedValue(existingUser);
      mockPrismaService.user.update.mockResolvedValue(updatedUser);

      // Act
      const result = await service.update(userId, updateUserDto);

      // Assert
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: updateUserDto,
      });
      expect(result).toEqual(updatedUser);
      expect(service['logger'].debug).toHaveBeenCalledWith(
        `Updating user with ID: ${userId}`,
      );
      expect(service['logger'].log).toHaveBeenCalledWith(
        `User updated successfully with ID: ${userId}`,
      );
    });

    it('should throw UserNotFoundException when updating non-existent user', async () => {
      // Arrange
      const userId = 'non-existent-id';
      const updateUserDto = TestDataFactory.updateUserDto();
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      // Act & Assert
      await expect(service.update(userId, updateUserDto)).rejects.toThrow(
        UserNotFoundException,
      );
      expect(mockPrismaService.user.update).not.toHaveBeenCalled();
    });

    it('should handle database errors during update', async () => {
      // Arrange
      const userId = 'test-user-id';
      const updateUserDto = TestDataFactory.updateUserDto();
      const existingUser = TestDataFactory.createMockUser({ id: userId });
      const dbError = new Error('Database connection failed');

      mockPrismaService.user.findUnique.mockResolvedValue(existingUser);
      mockPrismaService.user.update.mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.update(userId, updateUserDto)).rejects.toThrow(
        dbError,
      );
      expect(service['logger'].error).toHaveBeenCalledWith(
        'Failed to update user: Database connection failed',
        expect.any(String),
      );
    });
  });

  describe('remove', () => {
    it('should delete a user successfully', async () => {
      // Arrange
      const userId = 'test-user-id';
      const existingUser = TestDataFactory.createMockUser({ id: userId });

      mockPrismaService.user.findUnique.mockResolvedValue(existingUser);
      mockPrismaService.user.delete.mockResolvedValue(existingUser);

      // Act
      const result = await service.remove(userId);

      // Assert
      expect(mockPrismaService.user.delete).toHaveBeenCalledWith({
        where: { id: userId },
      });
      expect(result).toEqual(existingUser);
      expect(service['logger'].debug).toHaveBeenCalledWith(
        `Deleting user with ID: ${userId}`,
      );
      expect(service['logger'].log).toHaveBeenCalledWith(
        `User deleted successfully with ID: ${userId}`,
      );
    });

    it('should throw UserNotFoundException when deleting non-existent user', async () => {
      // Arrange
      const userId = 'non-existent-id';
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      // Act & Assert
      await expect(service.remove(userId)).rejects.toThrow(
        UserNotFoundException,
      );
      expect(mockPrismaService.user.delete).not.toHaveBeenCalled();
    });

    it('should handle database errors during delete', async () => {
      // Arrange
      const userId = 'test-user-id';
      const existingUser = TestDataFactory.createMockUser({ id: userId });
      const dbError = new Error('Database connection failed');

      mockPrismaService.user.findUnique.mockResolvedValue(existingUser);
      mockPrismaService.user.delete.mockRejectedValue(dbError);

      // Act & Assert
      await expect(service.remove(userId)).rejects.toThrow(dbError);
      expect(service['logger'].error).toHaveBeenCalledWith(
        'Failed to delete user: Database connection failed',
        expect.any(String),
      );
    });
  });

  describe('logging behavior', () => {
    it('should log appropriate level messages', async () => {
      // Arrange
      const createUserDto = TestDataFactory.createUserDto();
      const expectedUser = TestDataFactory.createMockUser(createUserDto);
      mockPrismaService.user.create.mockResolvedValue(expectedUser);

      // Act
      await service.create(createUserDto);

      // Assert
      expect(service['logger'].debug).toHaveBeenCalled(); // Debug level for detailed info
      expect(service['logger'].log).toHaveBeenCalled(); // Log level for success operations
    });

    it('should handle error logging with stack traces', async () => {
      // Arrange
      const createUserDto = TestDataFactory.createUserDto();
      const errorWithStack = new Error('Test error');
      errorWithStack.stack = 'Error: Test error\n    at test location';
      mockPrismaService.user.create.mockRejectedValue(errorWithStack);

      // Act & Assert
      await expect(service.create(createUserDto)).rejects.toThrow(
        errorWithStack,
      );
      expect(service['logger'].error).toHaveBeenCalledWith(
        'Failed to create user: Test error',
        errorWithStack.stack,
      );
    });

    it('should handle error logging without stack traces', async () => {
      // Arrange
      const createUserDto = TestDataFactory.createUserDto();
      const errorWithoutStack = 'String error';
      mockPrismaService.user.create.mockRejectedValue(errorWithoutStack);

      // Act & Assert
      await expect(service.create(createUserDto)).rejects.toBe(
        errorWithoutStack,
      );
      expect(service['logger'].error).toHaveBeenCalledWith(
        'Failed to create user: Unknown error',
        undefined,
      );
    });
  });

  describe('integration with PrismaService', () => {
    it('should call Prisma methods with correct parameters', async () => {
      // Arrange
      const createUserDto = TestDataFactory.createUserDto({
        email: 'integration@test.com',
        name: 'Integration Test User',
      });
      const expectedUser = TestDataFactory.createMockUser(createUserDto);
      mockPrismaService.user.create.mockResolvedValue(expectedUser);

      // Act
      await service.create(createUserDto);

      // Assert
      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: {
          email: 'integration@test.com',
          name: 'Integration Test User',
        },
      });
    });

    it('should handle partial updates correctly', async () => {
      // Arrange
      const userId = 'test-user-id';
      const partialUpdate = { name: 'Updated Name Only' };
      const existingUser = TestDataFactory.createMockUser({ id: userId });
      const updatedUser = TestDataFactory.createMockUser({
        ...existingUser,
        ...partialUpdate,
      });

      mockPrismaService.user.findUnique.mockResolvedValue(existingUser);
      mockPrismaService.user.update.mockResolvedValue(updatedUser);

      // Act
      await service.update(userId, partialUpdate);

      // Assert
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: { name: 'Updated Name Only' },
      });
    });
  });
});
