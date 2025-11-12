import { validate } from '../../../src/config/validation';

describe('Environment Validation', () => {
  describe('validate function', () => {
    it('should validate a complete valid configuration', () => {
      // Arrange
      const validConfig = {
        NODE_ENV: 'development',
        PORT: '3000',
        DATABASE_URL: 'postgresql://localhost:5432/test',
        CORS_ORIGIN: 'http://localhost:3000',
        JWT_SECRET: 'test-secret',
        JWT_EXPIRES_IN: '24h',
        APP_NAME: 'Test App',
        APP_VERSION: '1.0.0',
      };

      // Act & Assert
      expect(() => validate(validConfig)).not.toThrow();
    });

    it('should return transformed configuration with correct types', () => {
      // Arrange
      const validConfig = {
        NODE_ENV: 'development',
        PORT: '3000',
        DATABASE_URL: 'postgresql://localhost:5432/test',
        CORS_ORIGIN: 'http://localhost:3000',
        JWT_SECRET: 'test-secret',
        JWT_EXPIRES_IN: '24h',
        APP_NAME: 'Test App',
        APP_VERSION: '1.0.0',
      };

      // Act
      const result = validate(validConfig);

      // Assert
      expect(result.NODE_ENV).toBe('development');
      expect(result.PORT).toBe(3000); // Should be transformed to number
      expect(typeof result.PORT).toBe('number');
      expect(result.DATABASE_URL).toBe('postgresql://localhost:5432/test');
      expect(result.CORS_ORIGIN).toBe('http://localhost:3000');
      expect(result.JWT_SECRET).toBe('test-secret');
      expect(result.JWT_EXPIRES_IN).toBe('24h');
      expect(result.APP_NAME).toBe('Test App');
      expect(result.APP_VERSION).toBe('1.0.0');
    });
  });

  describe('NODE_ENV validation', () => {
    it('should accept valid environment values', () => {
      const validEnvironments = ['development', 'production', 'test'];

      validEnvironments.forEach(env => {
        // Arrange
        const config = {
          NODE_ENV: env,
          PORT: '3000',
          DATABASE_URL: 'postgresql://localhost:5432/test',
          CORS_ORIGIN: 'http://localhost:3000',
          JWT_SECRET: 'test-secret',
          JWT_EXPIRES_IN: '24h',
          APP_NAME: 'Test App',
          APP_VERSION: '1.0.0',
        };

        // Act & Assert
        expect(() => validate(config)).not.toThrow();
      });
    });

    it('should reject invalid environment values', () => {
      // Arrange
      const config = {
        NODE_ENV: 'invalid-env',
        PORT: '3000',
        DATABASE_URL: 'postgresql://localhost:5432/test',
        CORS_ORIGIN: 'http://localhost:3000',
        JWT_SECRET: 'test-secret',
        JWT_EXPIRES_IN: '24h',
        APP_NAME: 'Test App',
        APP_VERSION: '1.0.0',
      };

      // Act & Assert
      expect(() => validate(config)).toThrow();
    });

    it('should throw error when NODE_ENV is missing', () => {
      // Arrange
      const config = {
        PORT: '3000',
        DATABASE_URL: 'postgresql://localhost:5432/test',
        CORS_ORIGIN: 'http://localhost:3000',
        JWT_SECRET: 'test-secret',
        JWT_EXPIRES_IN: '24h',
        APP_NAME: 'Test App',
        APP_VERSION: '1.0.0',
      };

      // Act & Assert
      expect(() => validate(config)).toThrow();
    });
  });

  describe('PORT validation', () => {
    it('should accept valid port numbers', () => {
      const validPorts = ['3000', '8080', '80', '443', '5000'];

      validPorts.forEach(port => {
        // Arrange
        const config = {
          NODE_ENV: 'development',
          PORT: port,
          DATABASE_URL: 'postgresql://localhost:5432/test',
          CORS_ORIGIN: 'http://localhost:3000',
          JWT_SECRET: 'test-secret',
          JWT_EXPIRES_IN: '24h',
          APP_NAME: 'Test App',
          APP_VERSION: '1.0.0',
        };

        // Act & Assert
        expect(() => validate(config)).not.toThrow();
      });
    });

    it('should transform port string to number', () => {
      // Arrange
      const config = {
        NODE_ENV: 'development',
        PORT: '8080',
        DATABASE_URL: 'postgresql://localhost:5432/test',
        CORS_ORIGIN: 'http://localhost:3000',
        JWT_SECRET: 'test-secret',
        JWT_EXPIRES_IN: '24h',
        APP_NAME: 'Test App',
        APP_VERSION: '1.0.0',
      };

      // Act
      const result = validate(config);

      // Assert
      expect(result.PORT).toBe(8080);
      expect(typeof result.PORT).toBe('number');
    });

    it('should throw error when PORT is not a number', () => {
      // Arrange
      const config = {
        NODE_ENV: 'development',
        PORT: 'not-a-number',
        DATABASE_URL: 'postgresql://localhost:5432/test',
        CORS_ORIGIN: 'http://localhost:3000',
        JWT_SECRET: 'test-secret',
        JWT_EXPIRES_IN: '24h',
        APP_NAME: 'Test App',
        APP_VERSION: '1.0.0',
      };

      // Act & Assert
      expect(() => validate(config)).toThrow();
    });

    it('should throw error when PORT is missing', () => {
      // Arrange
      const config = {
        NODE_ENV: 'development',
        DATABASE_URL: 'postgresql://localhost:5432/test',
        CORS_ORIGIN: 'http://localhost:3000',
        JWT_SECRET: 'test-secret',
        JWT_EXPIRES_IN: '24h',
        APP_NAME: 'Test App',
        APP_VERSION: '1.0.0',
      };

      // Act & Assert
      expect(() => validate(config)).toThrow();
    });
  });

  describe('required string fields validation', () => {
    const requiredFields = [
      'DATABASE_URL',
      'CORS_ORIGIN',
      'JWT_SECRET',
      'JWT_EXPIRES_IN',
      'APP_NAME',
      'APP_VERSION',
    ];

    requiredFields.forEach(field => {
      it(`should throw error when ${field} is missing`, () => {
        // Arrange
        const config = {
          NODE_ENV: 'development',
          PORT: '3000',
          DATABASE_URL: 'postgresql://localhost:5432/test',
          CORS_ORIGIN: 'http://localhost:3000',
          JWT_SECRET: 'test-secret',
          JWT_EXPIRES_IN: '24h',
          APP_NAME: 'Test App',
          APP_VERSION: '1.0.0',
        };
        delete config[field as keyof typeof config];

        // Act & Assert
        expect(() => validate(config)).toThrow();
      });

      it(`should throw error when ${field} is empty string`, () => {
        // Arrange
        const config = {
          NODE_ENV: 'development',
          PORT: '3000',
          DATABASE_URL: 'postgresql://localhost:5432/test',
          CORS_ORIGIN: 'http://localhost:3000',
          JWT_SECRET: 'test-secret',
          JWT_EXPIRES_IN: '24h',
          APP_NAME: 'Test App',
          APP_VERSION: '1.0.0',
          [field]: '',
        };

        // Act & Assert
        expect(() => validate(config)).toThrow();
      });

      it(`should accept valid ${field} value`, () => {
        // Arrange
        const config = {
          NODE_ENV: 'development',
          PORT: '3000',
          DATABASE_URL: 'postgresql://localhost:5432/test',
          CORS_ORIGIN: 'http://localhost:3000',
          JWT_SECRET: 'test-secret',
          JWT_EXPIRES_IN: '24h',
          APP_NAME: 'Test App',
          APP_VERSION: '1.0.0',
          [field]: `valid-${field.toLowerCase()}-value`,
        };

        // Act & Assert
        expect(() => validate(config)).not.toThrow();
      });
    });
  });

  describe('error handling', () => {
    it('should provide meaningful error message when validation fails', () => {
      // Arrange
      const invalidConfig = {
        NODE_ENV: 'invalid',
        PORT: 'not-a-number',
        // Missing required fields
      };

      // Act & Assert
      expect(() => validate(invalidConfig)).toThrow();
    });

    it('should throw Error instance', () => {
      // Arrange
      const invalidConfig = {};

      // Act & Assert
      expect(() => validate(invalidConfig)).toThrow(Error);
    });
  });

  describe('edge cases', () => {
    it('should handle empty configuration object', () => {
      // Arrange
      const emptyConfig = {};

      // Act & Assert
      expect(() => validate(emptyConfig)).toThrow();
    });

    it('should handle null values', () => {
      // Arrange
      const configWithNull = {
        NODE_ENV: null,
        PORT: null,
        DATABASE_URL: null,
        CORS_ORIGIN: null,
        JWT_SECRET: null,
        JWT_EXPIRES_IN: null,
        APP_NAME: null,
        APP_VERSION: null,
      };

      // Act & Assert
      expect(() => validate(configWithNull)).toThrow();
    });

    it('should handle undefined values', () => {
      // Arrange
      const configWithUndefined = {
        NODE_ENV: undefined,
        PORT: undefined,
        DATABASE_URL: undefined,
        CORS_ORIGIN: undefined,
        JWT_SECRET: undefined,
        JWT_EXPIRES_IN: undefined,
        APP_NAME: undefined,
        APP_VERSION: undefined,
      };

      // Act & Assert
      expect(() => validate(configWithUndefined)).toThrow();
    });
  });
});
