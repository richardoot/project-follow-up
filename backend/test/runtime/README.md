# Runtime Testing Documentation

This directory contains runtime validation tests for the NestJS backend application, implementing Phase 3: Application Runtime Validation requirements.

## Test Scripts

### startup-test.js

Node.js-based runtime validation script that tests:

- Application startup from build output
- API endpoint accessibility and functionality
- Module loading verification
- Error handling and logging capabilities

**Usage:**

```bash
# Run from backend directory
node test/runtime/startup-test.js
```

**Features:**

- Automated application lifecycle management
- Comprehensive API endpoint testing
- Build output verification
- Graceful shutdown testing
- Detailed logging and error reporting

## Phase 3 Validation

### Task 3.1: Application Startup Testing ✅

- Clean build verification
- Application startup from dist output
- Environment configuration loading
- Database connection establishment
- Port binding verification
- Graceful shutdown testing

### Task 3.2: API Endpoint Validation ✅

- Health check endpoint (`/api/health`)
- API documentation (`/api/docs`)
- Users management endpoint (`/api/users`)
- Error handling validation
- CORS configuration testing

### Task 3.3: Module Loading Verification ✅

- Core module initialization verification
- Dependency injection testing
- Configuration module validation
- Circular dependency detection

### Task 3.4: Error Handling and Logging ✅

- Invalid configuration handling
- Error logging verification
- Request/response logging
- Unhandled exception handling

## Integration with Main Test Suite

These runtime tests complement the existing test infrastructure:

```
test/
├── runtime/           # Phase 3 runtime validation
│   ├── startup-test.js
│   └── README.md
├── unit/             # Unit tests
├── integration/      # Integration tests
└── fixtures/         # Test data
```

## Prerequisites

- Application must be built (`pnpm run build`)
- Database must be available (Docker Compose recommended)
- Port 3000 must be available for testing

## Environment Setup

```bash
# Start database
docker compose up -d postgres

# Build application
pnpm run build

# Run runtime tests
node test/runtime/startup-test.js
```

## Error Scenarios Tested

1. **Invalid Database Configuration**
   - Tests graceful handling of database connection failures
   - Verifies application doesn't crash on invalid DATABASE_URL

2. **Port Conflicts**
   - Tests behavior when configured port is unavailable
   - Verifies proper error reporting

3. **Module Loading Issues**
   - Tests detection of circular dependencies
   - Verifies missing module error handling

4. **API Error Responses**
   - Tests 404 responses for non-existent endpoints
   - Verifies proper error message formatting

## Success Criteria

All tests pass when:

- ✅ Application starts successfully from build output
- ✅ All core API endpoints respond correctly
- ✅ Health checks return proper status
- ✅ Error handling works as expected
- ✅ Logging functions correctly
- ✅ Application shuts down gracefully

## Troubleshooting

### Common Issues

1. **Port Already in Use**

   ```bash
   # Check what's using port 3000
   lsof -i :3000

   # Kill process if needed
   kill -9 <PID>
   ```

2. **Database Connection Failed**

   ```bash
   # Start database
   docker compose up -d postgres

   # Check database status
   docker compose ps
   ```

3. **Build Output Missing**
   ```bash
   # Clean and rebuild
   pnpm run clean
   pnpm run build
   ```

### Debug Mode

Run tests with debug output:

```bash
NODE_ENV=development DEBUG=* node test/runtime/startup-test.js
```

## Future Enhancements

1. **Performance Testing**: Add load testing capabilities
2. **Security Validation**: Add security-focused runtime tests
3. **Container Testing**: Docker-based testing scenarios
4. **Metrics Collection**: Application performance metrics
5. **Auto-scaling Tests**: Behavior under scaling scenarios
