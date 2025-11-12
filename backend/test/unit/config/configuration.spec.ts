import configuration from '../../../src/config/configuration';

describe('Configuration', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe('port configuration', () => {
    it('should use PORT environment variable when provided', () => {
      // Arrange
      process.env.PORT = '8080';

      // Act
      const config = configuration();

      // Assert
      expect(config.port).toBe(8080);
    });

    it('should default to 3000 when PORT is not provided', () => {
      // Arrange
      delete process.env.PORT;

      // Act
      const config = configuration();

      // Assert
      expect(config.port).toBe(3000);
    });

    it('should parse PORT as integer', () => {
      // Arrange
      process.env.PORT = '4000';

      // Act
      const config = configuration();

      // Assert
      expect(config.port).toBe(4000);
      expect(typeof config.port).toBe('number');
    });
  });

  describe('database configuration', () => {
    it('should use DATABASE_URL from environment', () => {
      // Arrange
      const databaseUrl = 'postgresql://user:pass@localhost:5432/testdb';
      process.env.DATABASE_URL = databaseUrl;

      // Act
      const config = configuration();

      // Assert
      expect(config.database.url).toBe(databaseUrl);
    });

    it('should be undefined when DATABASE_URL is not set', () => {
      // Arrange
      delete process.env.DATABASE_URL;

      // Act
      const config = configuration();

      // Assert
      expect(config.database.url).toBeUndefined();
    });
  });

  describe('CORS configuration', () => {
    it('should use CORS_ORIGIN from environment', () => {
      // Arrange
      process.env.CORS_ORIGIN = 'https://example.com';

      // Act
      const config = configuration();

      // Assert
      expect(config.cors.origin).toBe('https://example.com');
    });

    it('should default to * when CORS_ORIGIN is not provided', () => {
      // Arrange
      delete process.env.CORS_ORIGIN;

      // Act
      const config = configuration();

      // Assert
      expect(config.cors.origin).toBe('*');
    });
  });

  describe('JWT configuration', () => {
    it('should use JWT_SECRET from environment', () => {
      // Arrange
      process.env.JWT_SECRET = 'super-secret-key';

      // Act
      const config = configuration();

      // Assert
      expect(config.jwt.secret).toBe('super-secret-key');
    });

    it('should default to dev-secret when JWT_SECRET is not provided', () => {
      // Arrange
      delete process.env.JWT_SECRET;

      // Act
      const config = configuration();

      // Assert
      expect(config.jwt.secret).toBe('dev-secret');
    });

    it('should use JWT_EXPIRES_IN from environment', () => {
      // Arrange
      process.env.JWT_EXPIRES_IN = '7d';

      // Act
      const config = configuration();

      // Assert
      expect(config.jwt.expiresIn).toBe('7d');
    });

    it('should default to 24h when JWT_EXPIRES_IN is not provided', () => {
      // Arrange
      delete process.env.JWT_EXPIRES_IN;

      // Act
      const config = configuration();

      // Assert
      expect(config.jwt.expiresIn).toBe('24h');
    });
  });

  describe('app configuration', () => {
    it('should use APP_NAME from environment', () => {
      // Arrange
      process.env.APP_NAME = 'Custom App Name';

      // Act
      const config = configuration();

      // Assert
      expect(config.app.name).toBe('Custom App Name');
    });

    it('should default to standard name when APP_NAME is not provided', () => {
      // Arrange
      delete process.env.APP_NAME;

      // Act
      const config = configuration();

      // Assert
      expect(config.app.name).toBe('Task Management Foundation API');
    });

    it('should use APP_VERSION from environment', () => {
      // Arrange
      process.env.APP_VERSION = '2.0.0';

      // Act
      const config = configuration();

      // Assert
      expect(config.app.version).toBe('2.0.0');
    });

    it('should default to 1.0.0 when APP_VERSION is not provided', () => {
      // Arrange
      delete process.env.APP_VERSION;

      // Act
      const config = configuration();

      // Assert
      expect(config.app.version).toBe('1.0.0');
    });

    it('should use NODE_ENV from environment', () => {
      // Arrange
      process.env.NODE_ENV = 'production';

      // Act
      const config = configuration();

      // Assert
      expect(config.app.environment).toBe('production');
    });

    it('should default to development when NODE_ENV is not provided', () => {
      // Arrange
      delete process.env.NODE_ENV;

      // Act
      const config = configuration();

      // Assert
      expect(config.app.environment).toBe('development');
    });
  });

  describe('full configuration object', () => {
    it('should return complete configuration object', () => {
      // Arrange
      process.env.PORT = '3000';
      process.env.DATABASE_URL = 'postgresql://localhost:5432/test';
      process.env.CORS_ORIGIN = 'http://localhost:3000';
      process.env.JWT_SECRET = 'test-secret';
      process.env.JWT_EXPIRES_IN = '1h';
      process.env.APP_NAME = 'Test App';
      process.env.APP_VERSION = '1.0.0';
      process.env.NODE_ENV = 'test';

      // Act
      const config = configuration();

      // Assert
      expect(config).toEqual({
        port: 3000,
        database: {
          url: 'postgresql://localhost:5432/test',
        },
        cors: {
          origin: 'http://localhost:3000',
        },
        jwt: {
          secret: 'test-secret',
          expiresIn: '1h',
        },
        app: {
          name: 'Test App',
          version: '1.0.0',
          environment: 'test',
        },
      });
    });
  });
});
