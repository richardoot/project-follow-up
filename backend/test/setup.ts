// Global test setup for unit tests
// Unit tests should not connect to real database
import 'reflect-metadata';

// Global test configuration
jest.setTimeout(30000);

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
