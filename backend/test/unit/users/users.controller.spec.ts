import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from '../../../src/users/users.controller';
import { UsersService } from '../../../src/users/users.service';
import { TestDataFactory } from '../../fixtures/test-data';
import { UserNotFoundException } from '../../../src/common/exceptions/user-not-found.exception';

describe('UsersController', () => {
  let controller: UsersController;
  let usersService: UsersService;

  const mockUsersService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    usersService = module.get<UsersService>(UsersService);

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
      mockUsersService.create.mockResolvedValue(expectedUser);

      // Act
      const result = await controller.create(createUserDto);

      // Assert
      expect(usersService.create).toHaveBeenCalledWith(createUserDto);
      expect(usersService.create).toHaveBeenCalledTimes(1);
      expect(result).toEqual(expectedUser);
    });

    it('should pass through service errors', async () => {
      // Arrange
      const createUserDto = TestDataFactory.createUserDto();
      const serviceError = new Error('Service error');
      mockUsersService.create.mockRejectedValue(serviceError);

      // Act & Assert
      await expect(controller.create(createUserDto)).rejects.toThrow(
        serviceError,
      );
      expect(usersService.create).toHaveBeenCalledWith(createUserDto);
    });

    it('should handle validation errors from service', async () => {
      // Arrange
      const createUserDto = TestDataFactory.createUserDto();
      const validationError = new Error('Validation failed');
      mockUsersService.create.mockRejectedValue(validationError);

      // Act & Assert
      await expect(controller.create(createUserDto)).rejects.toThrow(
        'Validation failed',
      );
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      // Arrange
      const expectedUsers = TestDataFactory.createMockUsers(3);
      mockUsersService.findAll.mockResolvedValue(expectedUsers);

      // Act
      const result = await controller.findAll();

      // Assert
      expect(usersService.findAll).toHaveBeenCalledTimes(1);
      expect(usersService.findAll).toHaveBeenCalledWith();
      expect(result).toEqual(expectedUsers);
    });

    it('should return empty array when no users exist', async () => {
      // Arrange
      mockUsersService.findAll.mockResolvedValue([]);

      // Act
      const result = await controller.findAll();

      // Assert
      expect(result).toEqual([]);
      expect(usersService.findAll).toHaveBeenCalledTimes(1);
    });

    it('should handle service errors', async () => {
      // Arrange
      const serviceError = new Error('Database error');
      mockUsersService.findAll.mockRejectedValue(serviceError);

      // Act & Assert
      await expect(controller.findAll()).rejects.toThrow(serviceError);
    });
  });

  describe('findOne', () => {
    it('should return a user by ID', async () => {
      // Arrange
      const userId = 'test-user-id';
      const expectedUser = TestDataFactory.createMockUser({ id: userId });
      mockUsersService.findOne.mockResolvedValue(expectedUser);

      // Act
      const result = await controller.findOne(userId);

      // Assert
      expect(usersService.findOne).toHaveBeenCalledWith(userId);
      expect(usersService.findOne).toHaveBeenCalledTimes(1);
      expect(result).toEqual(expectedUser);
    });

    it('should handle UserNotFoundException', async () => {
      // Arrange
      const userId = 'non-existent-id';
      const notFoundError = new UserNotFoundException(userId);
      mockUsersService.findOne.mockRejectedValue(notFoundError);

      // Act & Assert
      await expect(controller.findOne(userId)).rejects.toThrow(
        UserNotFoundException,
      );
      expect(usersService.findOne).toHaveBeenCalledWith(userId);
    });

    it('should handle database errors', async () => {
      // Arrange
      const userId = 'test-user-id';
      const dbError = new Error('Database connection failed');
      mockUsersService.findOne.mockRejectedValue(dbError);

      // Act & Assert
      await expect(controller.findOne(userId)).rejects.toThrow(dbError);
    });
  });

  describe('update', () => {
    it('should update a user successfully', async () => {
      // Arrange
      const userId = 'test-user-id';
      const updateUserDto = TestDataFactory.updateUserDto();
      const expectedUser = TestDataFactory.createMockUser({
        id: userId,
        ...updateUserDto,
      });
      mockUsersService.update.mockResolvedValue(expectedUser);

      // Act
      const result = await controller.update(userId, updateUserDto);

      // Assert
      expect(usersService.update).toHaveBeenCalledWith(userId, updateUserDto);
      expect(usersService.update).toHaveBeenCalledTimes(1);
      expect(result).toEqual(expectedUser);
    });

    it('should handle UserNotFoundException during update', async () => {
      // Arrange
      const userId = 'non-existent-id';
      const updateUserDto = TestDataFactory.updateUserDto();
      const notFoundError = new UserNotFoundException(userId);
      mockUsersService.update.mockRejectedValue(notFoundError);

      // Act & Assert
      await expect(controller.update(userId, updateUserDto)).rejects.toThrow(
        UserNotFoundException,
      );
      expect(usersService.update).toHaveBeenCalledWith(userId, updateUserDto);
    });

    it('should handle validation errors during update', async () => {
      // Arrange
      const userId = 'test-user-id';
      const updateUserDto = TestDataFactory.updateUserDto();
      const validationError = new Error('Invalid email format');
      mockUsersService.update.mockRejectedValue(validationError);

      // Act & Assert
      await expect(controller.update(userId, updateUserDto)).rejects.toThrow(
        'Invalid email format',
      );
    });

    it('should handle partial updates', async () => {
      // Arrange
      const userId = 'test-user-id';
      const partialUpdate = { name: 'Updated Name Only' };
      const expectedUser = TestDataFactory.createMockUser({
        id: userId,
        name: 'Updated Name Only',
      });
      mockUsersService.update.mockResolvedValue(expectedUser);

      // Act
      const result = await controller.update(userId, partialUpdate);

      // Assert
      expect(usersService.update).toHaveBeenCalledWith(userId, partialUpdate);
      expect(result).toEqual(expectedUser);
    });
  });

  describe('remove', () => {
    it('should delete a user successfully', async () => {
      // Arrange
      const userId = 'test-user-id';
      const expectedUser = TestDataFactory.createMockUser({ id: userId });
      mockUsersService.remove.mockResolvedValue(expectedUser);

      // Act
      const result = await controller.remove(userId);

      // Assert
      expect(usersService.remove).toHaveBeenCalledWith(userId);
      expect(usersService.remove).toHaveBeenCalledTimes(1);
      expect(result).toEqual(expectedUser);
    });

    it('should handle UserNotFoundException during delete', async () => {
      // Arrange
      const userId = 'non-existent-id';
      const notFoundError = new UserNotFoundException(userId);
      mockUsersService.remove.mockRejectedValue(notFoundError);

      // Act & Assert
      await expect(controller.remove(userId)).rejects.toThrow(
        UserNotFoundException,
      );
      expect(usersService.remove).toHaveBeenCalledWith(userId);
    });

    it('should handle database errors during delete', async () => {
      // Arrange
      const userId = 'test-user-id';
      const dbError = new Error('Database error');
      mockUsersService.remove.mockRejectedValue(dbError);

      // Act & Assert
      await expect(controller.remove(userId)).rejects.toThrow(dbError);
    });
  });

  describe('controller definition', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });

    it('should have all CRUD methods', () => {
      expect(controller.create).toBeDefined();
      expect(controller.findAll).toBeDefined();
      expect(controller.findOne).toBeDefined();
      expect(controller.update).toBeDefined();
      expect(controller.remove).toBeDefined();
    });

    it('should be properly instantiated with dependencies', () => {
      expect(controller).toBeInstanceOf(UsersController);
      expect(usersService).toBeDefined();
    });
  });

  describe('method signatures', () => {
    it('should accept correct parameters for create', async () => {
      // Arrange
      const createUserDto = TestDataFactory.createUserDto();
      mockUsersService.create.mockResolvedValue(
        TestDataFactory.createMockUser(),
      );

      // Act
      await controller.create(createUserDto);

      // Assert
      expect(usersService.create).toHaveBeenCalledWith(createUserDto);
    });

    it('should accept correct parameters for findOne', async () => {
      // Arrange
      const userId = 'test-id';
      mockUsersService.findOne.mockResolvedValue(
        TestDataFactory.createMockUser(),
      );

      // Act
      await controller.findOne(userId);

      // Assert
      expect(usersService.findOne).toHaveBeenCalledWith(userId);
    });

    it('should accept correct parameters for update', async () => {
      // Arrange
      const userId = 'test-id';
      const updateDto = TestDataFactory.updateUserDto();
      mockUsersService.update.mockResolvedValue(
        TestDataFactory.createMockUser(),
      );

      // Act
      await controller.update(userId, updateDto);

      // Assert
      expect(usersService.update).toHaveBeenCalledWith(userId, updateDto);
    });

    it('should accept correct parameters for remove', async () => {
      // Arrange
      const userId = 'test-id';
      mockUsersService.remove.mockResolvedValue(
        TestDataFactory.createMockUser(),
      );

      // Act
      await controller.remove(userId);

      // Assert
      expect(usersService.remove).toHaveBeenCalledWith(userId);
    });
  });
});
