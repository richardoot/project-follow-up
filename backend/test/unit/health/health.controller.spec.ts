import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from '../../../src/health/health.controller';
import { HealthService } from '../../../src/health/health.service';

describe('HealthController', () => {
  let controller: HealthController;
  let healthService: HealthService;

  const mockHealthService = {
    getHealth: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthService,
          useValue: mockHealthService,
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    healthService = module.get<HealthService>(HealthService);

    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('getHealth', () => {
    it('should return health status from service', () => {
      // Arrange
      const expectedHealth = {
        status: 'ok',
        timestamp: '2023-01-01T00:00:00.000Z',
      };
      mockHealthService.getHealth.mockReturnValue(expectedHealth);

      // Act
      const result = controller.getHealth();

      // Assert
      expect(healthService.getHealth).toHaveBeenCalledTimes(1);
      expect(result).toEqual(expectedHealth);
    });

    it('should call health service without any parameters', () => {
      // Arrange
      const expectedHealth = {
        status: 'ok',
        timestamp: '2023-01-01T00:00:00.000Z',
      };
      mockHealthService.getHealth.mockReturnValue(expectedHealth);

      // Act
      controller.getHealth();

      // Assert
      expect(healthService.getHealth).toHaveBeenCalledWith();
    });

    it('should return the exact response from health service', () => {
      // Arrange
      const serviceResponse = {
        status: 'ok',
        timestamp: '2023-12-25T12:00:00.000Z',
      };
      mockHealthService.getHealth.mockReturnValue(serviceResponse);

      // Act
      const result = controller.getHealth();

      // Assert
      expect(result).toBe(serviceResponse);
      expect(result.status).toBe('ok');
      expect(result.timestamp).toBe('2023-12-25T12:00:00.000Z');
    });

    it('should handle service errors gracefully', () => {
      // Arrange
      const serviceError = new Error('Service unavailable');
      mockHealthService.getHealth.mockImplementation(() => {
        throw serviceError;
      });

      // Act & Assert
      expect(() => controller.getHealth()).toThrow('Service unavailable');
      expect(healthService.getHealth).toHaveBeenCalledTimes(1);
    });
  });

  describe('controller definition', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });

    it('should have getHealth method', () => {
      expect(controller.getHealth).toBeDefined();
      expect(typeof controller.getHealth).toBe('function');
    });

    it('should be properly instantiated with dependencies', () => {
      expect(controller).toBeInstanceOf(HealthController);
      expect(healthService).toBeDefined();
    });
  });
});
