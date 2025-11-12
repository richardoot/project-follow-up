# API Testing Tool Integration Guide

This guide provides comprehensive instructions for testing the NestJS backend API using various tools and methods.

## Prerequisites

- Application running on port 3000 (default)
- Valid database connection (PostgreSQL via Docker)
- Dependencies installed (`pnpm install`)

## Quick Start

1. Start the application:

   ```bash
   pnpm run start:dev
   ```

2. Verify health endpoint:
   ```bash
   curl http://localhost:3000/health
   ```

## Available Endpoints

### Health Check

- **Endpoint**: `GET /health`
- **Description**: System health status
- **Response**: JSON with status and timestamp

### Users API

- **Endpoint**: `GET /users`
- **Description**: Get all users
- **Response**: Array of user objects

- **Endpoint**: `POST /users`
- **Description**: Create new user
- **Body**: JSON with user data

- **Endpoint**: `GET /users/:id`
- **Description**: Get user by ID
- **Response**: User object

- **Endpoint**: `PATCH /users/:id`
- **Description**: Update user by ID
- **Body**: JSON with partial user data

- **Endpoint**: `DELETE /users/:id`
- **Description**: Delete user by ID
- **Response**: Success confirmation

## Testing with cURL

### Health Check

```bash
curl -X GET http://localhost:3000/health \
  -H "Content-Type: application/json"
```

Expected Response:

```json
{
  "status": "ok",
  "timestamp": "2025-11-06T10:30:00.000Z"
}
```

### Get All Users

```bash
curl -X GET http://localhost:3000/users \
  -H "Content-Type: application/json"
```

### Create User

```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "name": "Test User"
  }'
```

### Get User by ID

```bash
curl -X GET http://localhost:3000/users/1 \
  -H "Content-Type: application/json"
```

### Update User

```bash
curl -X PATCH http://localhost:3000/users/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated User Name"
  }'
```

### Delete User

```bash
curl -X DELETE http://localhost:3000/users/1 \
  -H "Content-Type: application/json"
```

## Testing with Postman

### Import Collection

1. Create a new Postman collection
2. Add the following requests:

#### Health Check Request

- **Method**: GET
- **URL**: `{{baseUrl}}/health`
- **Headers**: `Content-Type: application/json`

#### Users Requests

- **Get Users**: `GET {{baseUrl}}/users`
- **Create User**: `POST {{baseUrl}}/users`
- **Get User**: `GET {{baseUrl}}/users/{{userId}}`
- **Update User**: `PATCH {{baseUrl}}/users/{{userId}}`
- **Delete User**: `DELETE {{baseUrl}}/users/{{userId}}`

### Environment Variables

Set up a Postman environment with:

- `baseUrl`: `http://localhost:3000`
- `userId`: `1` (or dynamic value from responses)

### Collection JSON Export

```json
{
  "info": {
    "name": "Project Follow-up Backend API",
    "description": "NestJS backend API for task management",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "url": {
          "raw": "{{baseUrl}}/health",
          "host": ["{{baseUrl}}"],
          "path": ["health"]
        }
      }
    },
    {
      "name": "Get Users",
      "request": {
        "method": "GET",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "url": {
          "raw": "{{baseUrl}}/users",
          "host": ["{{baseUrl}}"],
          "path": ["users"]
        }
      }
    },
    {
      "name": "Create User",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\\n  \\"email\\": \\"test@example.com\\",\\n  \\"name\\": \\"Test User\\"\\n}"
        },
        "url": {
          "raw": "{{baseUrl}}/users",
          "host": ["{{baseUrl}}"],
          "path": ["users"]
        }
      }
    }
  ]
}
```

## Testing with Insomnia

### Import Workspace

1. Create new workspace: "Project Follow-up Backend"
2. Import the following requests:

#### Health Check

- **Method**: GET
- **URL**: `http://localhost:3000/health`

#### Users CRUD

- **Get Users**: `GET http://localhost:3000/users`
- **Create User**: `POST http://localhost:3000/users`
- **Get User**: `GET http://localhost:3000/users/1`
- **Update User**: `PATCH http://localhost:3000/users/1`
- **Delete User**: `DELETE http://localhost:3000/users/1`

### Environment Setup

Create environment with:

- `base_url`: `http://localhost:3000`

## Automated Testing Tools

### Jest Integration Tests

The project includes E2E tests that can be run with:

```bash
pnpm run test:e2e
```

### Supertest Examples

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/health (GET)', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect(res => {
        expect(res.body).toHaveProperty('status', 'ok');
        expect(res.body).toHaveProperty('timestamp');
      });
  });

  it('/users (GET)', () => {
    return request(app.getHttpServer())
      .get('/users')
      .expect(200)
      .expect(res => {
        expect(Array.isArray(res.body)).toBe(true);
      });
  });
});
```

### Newman (Postman CLI)

Run Postman collections from command line:

```bash
# Install Newman globally
npm install -g newman

# Run collection
newman run postman_collection.json \
  -e postman_environment.json \
  --reporters html \
  --reporter-html-export results.html
```

## API Documentation

### Swagger/OpenAPI

The API includes Swagger documentation accessible at:

- **URL**: `http://localhost:3000/api`
- **JSON**: `http://localhost:3000/api-json`

### Testing via Swagger UI

1. Navigate to `http://localhost:3000/api`
2. Explore available endpoints
3. Use "Try it out" functionality
4. Test requests directly from the interface

## Troubleshooting

### Common Issues

#### Connection Refused

- **Problem**: `curl: (7) Failed to connect to localhost port 3000`
- **Solution**: Ensure application is running with `pnpm run start:dev`

#### Database Connection Errors

- **Problem**: Application fails to start with database errors
- **Solution**:
  1. Start PostgreSQL: `pnpm run dev:docker:up`
  2. Run migrations: `pnpm run db:migrate`

#### CORS Issues

- **Problem**: Browser requests blocked by CORS policy
- **Solution**: Check CORS configuration in main.ts

#### Invalid JSON Responses

- **Problem**: Unexpected response format
- **Solution**: Verify Content-Type headers and request format

### Health Check Troubleshooting

```bash
# Test if port is accessible
nc -zv localhost 3000

# Check if process is listening
lsof -i :3000

# Test with verbose curl
curl -v http://localhost:3000/health
```

### Database Troubleshooting

```bash
# Check Docker containers
docker ps

# Check database logs
docker logs project-follow-up-postgres

# Connect to database directly
docker exec -it project-follow-up-postgres psql -U postgres -d project_follow_up
```

## Performance Testing

### Load Testing with Artillery

```yaml
# artillery-config.yml
config:
  target: 'http://localhost:3000'
  phases:
    - duration: 60
      arrivalRate: 10
      name: Warm up
    - duration: 120
      arrivalRate: 20
      name: Load test

scenarios:
  - name: Health check
    weight: 50
    flow:
      - get:
          url: '/health'
  - name: Users API
    weight: 50
    flow:
      - get:
          url: '/users'
```

Run with:

```bash
npx artillery run artillery-config.yml
```

## CI/CD Integration

### GitHub Actions Example

```yaml
name: API Testing
on: [push, pull_request]

jobs:
  api-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: pnpm install

      - name: Start database
        run: docker-compose up -d postgres

      - name: Run migrations
        run: pnpm run db:migrate

      - name: Start application
        run: pnpm run start &

      - name: Wait for application
        run: sleep 10

      - name: Test health endpoint
        run: |
          curl -f http://localhost:3000/health || exit 1

      - name: Run E2E tests
        run: pnpm run test:e2e
```

This guide provides comprehensive API testing coverage for development, testing, and production environments.
