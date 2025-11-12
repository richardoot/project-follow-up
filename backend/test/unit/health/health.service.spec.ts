import { Test, TestingModule } from '@nestjs/testing';
import { HealthService } from '../../../src/health/health.service';

describe('HealthService', () => {
  let service: HealthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HealthService],
    }).compile();

    service = module.get<HealthService>(HealthService);
  });

  describe('getHealth', () => {
    it('should return health status with timestamp', () => {
      // Arrange
      const beforeCall = new Date();

      // Act
      const result = service.getHealth();

      // Assert
      const afterCall = new Date();

      expect(result).toBeDefined();
      expect(result.status).toBe('ok');
      expect(result.timestamp).toBeDefined();

      // Verify timestamp is recent and valid
      const timestamp = new Date(result.timestamp);
      expect(timestamp.getTime()).toBeGreaterThanOrEqual(beforeCall.getTime());
      expect(timestamp.getTime()).toBeLessThanOrEqual(afterCall.getTime());
    });

    it('should return consistent status value', () => {
      // Act
      const result1 = service.getHealth();
      const result2 = service.getHealth();

      // Assert
      expect(result1.status).toBe('ok');
      expect(result2.status).toBe('ok');
      expect(result1.status).toBe(result2.status);
    });

    it('should return different timestamps on multiple calls', async () => {
      // Act
      const result1 = service.getHealth();

      // Wait a sufficient amount to ensure different timestamps
      await new Promise(resolve => setTimeout(resolve, 10));

      const result2 = service.getHealth();

      // Assert
      expect(result1.timestamp).not.toBe(result2.timestamp);
      expect(new Date(result1.timestamp).getTime()).toBeLessThanOrEqual(
        new Date(result2.timestamp).getTime(),
      );
    });
  });
});
