# Task Management Foundation API

A robust, modern backend API built with NestJS, Prisma, and PostgreSQL. This API provides the foundational infrastructure for task and collection management features with comprehensive user management, health monitoring, and enterprise-grade development practices.

## 🚀 Quick Start

### Prerequisites

- **Node.js** 24+
- **pnpm** (recommended package manager)
- **Docker** and **Docker Compose**
- **Git**

### Docker Quick Start (Recommended)

```bash
# Start full stack with Docker
docker-compose up -d

# Access the API
curl http://localhost:3000/health
```

This will automatically:

- Build optimized Docker images
- Start PostgreSQL database
- Run database migrations
- Start the backend API
- Enable health monitoring

### One-Command Development Setup

```bash
pnpm run dev:setup:full
```

This automated script will:

- Install all dependencies
- Start Docker services
- Run database migrations
- Seed test data
- Build the application
- Run tests to verify setup

### Manual Setup

1. **Clone and install dependencies**

   ```bash
   git clone <repository-url>
   cd backend
   pnpm install
   ```

2. **Environment setup**

   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start database**

   ```bash
   pnpm run dev:docker:up
   ```

4. **Database setup**

   ```bash
   pnpm run db:setup
   ```

5. **Start development server**
   ```bash
   pnpm run start:dev
   ```

## 📖 API Documentation

Once running, access the interactive API documentation:

- **Swagger UI**: http://localhost:3000/api/docs
- **Health Check**: http://localhost:3000/api/health

## 🏗️ Architecture

### Technology Stack

- **Framework**: NestJS with Fastify adapter
- **Database**: PostgreSQL with Prisma ORM
- **Logger**: Pino for structured logging
- **Validation**: class-validator and class-transformer
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest with comprehensive test coverage

### Project Structure

```
backend/
├── src/
│   ├── main.ts                 # Application entry point
│   ├── app.module.ts           # Root application module
│   ├── config/                 # Configuration management
│   │   ├── configuration.ts    # Environment configuration
│   │   └── validation.ts       # Environment validation schema
│   ├── common/                 # Shared utilities
│   │   ├── exceptions/         # Custom exception classes
│   │   └── filters/            # Global exception filters
│   ├── health/                 # Health check endpoints
│   ├── users/                  # User management module
│   └── prisma/                 # Database service
├── prisma/
│   ├── schema.prisma           # Database schema
│   ├── migrations/             # Database migrations
│   └── seed.ts                 # Database seeding
├── test/                       # Test files
├── scripts/                    # Development scripts
└── docs/                       # Additional documentation
```

## 🛠️ Development

### Available Scripts

#### Core Development

- `pnpm start:dev` - Start development server with hot reload
- `pnpm start:debug` - Start with debug mode
- `pnpm build` - Build for production
- `pnpm build:prod` - Build for production with optimizations
- `pnpm build:verify` - Build and verify output
- `pnpm start` - Start production server

#### Code Quality

- `pnpm lint` - Run ESLint with auto-fix
- `pnpm lint:check` - Check linting without fixing
- `pnpm format` - Format code with Prettier
- `pnpm format:check` - Check formatting
- `pnpm check` - Run all quality checks

#### Testing

- `pnpm test` - Run unit tests
- `pnpm test:watch` - Run tests in watch mode
- `pnpm test:cov` - Run tests with coverage
- `pnpm test:e2e` - Run end-to-end tests
- `pnpm test:all` - Run all tests

#### Database Management

- `pnpm db:migrate` - Run database migrations
- `pnpm db:seed` - Seed database with test data
- `pnpm db:reset` - Reset database
- `pnpm db:studio` - Open Prisma Studio
- `pnpm db:setup` - Run migrations and seed

#### Development Utilities

- `pnpm dev:setup` - Quick development setup
- `pnpm dev:reset` - Reset development environment
- `pnpm health` - Check API health
- `pnpm clean` - Clean build artifacts

#### Docker Management

- `pnpm dev:docker:up` - Start Docker services
- `pnpm dev:docker:down` - Stop Docker services
- `pnpm dev:docker:reset` - Reset Docker services

#### Infrastructure Testing

- `./scripts/test-hooks.sh` - Test git hooks functionality
- `./scripts/test-build.sh` - Test build system
- `./scripts/test-docker.sh` - Test Docker infrastructure
- `./scripts/phase3-validation.sh` - Comprehensive integration testing

### Development Workflow

#### Option 1: Docker Development (Recommended)

1. **Start development environment**

   ```bash
   docker-compose --profile dev up -d backend-dev
   ```

2. **Make changes** - Live reload is enabled with volume mounting

3. **Run tests**

   ```bash
   pnpm run test:watch
   ```

4. **Check code quality**

   ```bash
   pnpm run check
   ```

5. **Commit changes** - Enhanced pre-commit hooks will run automatically

#### Option 2: Local Development

1. **Start local development**

   ```bash
   pnpm run start:dev
   ```

2. **Make changes** - Hot reload is enabled

3. **Build and test**

   ```bash
   pnpm run build:verify
   pnpm run test:all
   ```

4. **Test Docker build**

   ```bash
   ./scripts/test-docker.sh
   ```

5. **Commit changes** - Pre-commit hooks validate code quality

## 🔧 Configuration

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
# Database
DATABASE_URL="postgresql://followup_user:followup_password@localhost:5432/FollowUp"

# Server
PORT=3000
NODE_ENV=development

# CORS
CORS_ORIGIN="*"

# JWT (for future authentication)
JWT_SECRET="your-jwt-secret-here"
JWT_EXPIRES_IN="24h"

# Application
APP_NAME="Task Management Foundation API"
APP_VERSION="1.0.0"
```

### Docker Environment Configuration

**Production (docker-compose.yml):**

```yaml
backend:
  environment:
    DATABASE_URL: postgresql://followup_user:followup_password@postgres:5432/FollowUp
    NODE_ENV: production
    PORT: 3000
```

**Development (docker-compose.yml with --profile dev):**

```yaml
backend-dev:
  environment:
    DATABASE_URL: postgresql://followup_user:followup_password@postgres:5432/FollowUp
    NODE_ENV: development
    PORT: 3000
```

### Configuration Validation

The application validates all environment variables on startup using a robust schema validation system. Missing or invalid environment variables will cause the application to fail gracefully with clear error messages.

## 📊 API Endpoints

### Health Check

- `GET /api/health` - System health status

### Users

- `GET /api/users` - List all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

All endpoints include:

- **Input validation** with detailed error messages
- **Consistent error responses** with proper HTTP status codes
- **Comprehensive API documentation** via Swagger
- **Request/response logging** for debugging

## 🧪 Testing

### Test Coverage

The project maintains comprehensive test coverage across:

- **Unit tests** for services and controllers
- **Integration tests** for API endpoints
- **Database tests** with proper test isolation
- **Error handling tests** for edge cases

### Running Tests

```bash
# Run all tests
pnpm test:all

# Run with coverage
pnpm test:cov

# Run specific test file
pnpm test users.service.spec.ts

# Run integration tests
pnpm test:e2e
```

### Test Data

Test utilities and factories are available in `test/fixtures/test-data.ts` for generating consistent test data.

## 🚦 Error Handling

The API implements comprehensive error handling:

- **Global exception filter** catches all unhandled exceptions
- **Custom exception classes** for specific error scenarios
- **Prisma error mapping** with appropriate HTTP status codes
- **Structured error logging** for debugging
- **Consistent error response format**

Example error response:

```json
{
  "statusCode": 404,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/users/invalid-id",
  "method": "GET",
  "message": "User with ID invalid-id not found",
  "error": "Not Found"
}
```

## 📝 Logging

Structured logging is implemented using Pino:

- **Development**: Pretty-printed logs with colors
- **Production**: Structured JSON logs
- **Request/response logging** for all HTTP requests
- **Error logging** with stack traces
- **Configurable log levels** per environment

## 🔒 Security

Security best practices implemented:

- **Input validation** on all endpoints
- **SQL injection protection** via Prisma ORM
- **CORS configuration** for cross-origin requests
- **Environment variable validation**
- **Error message sanitization** in production

### Container Security

- **Non-root user execution**: Containers run as `nestjs:nodejs` (UID 1001)
- **Minimal attack surface**: Production images contain only necessary dependencies
- **Security updates**: Alpine base images with regular security patches
- **Network isolation**: Services communicate via dedicated Docker network
- **Secrets management**: Sensitive data via environment variables only
- **Package manager removal**: npm/pnpm removed from production images

### Security Validation

Run security checks:

```bash
# Check for hardcoded secrets
grep -r "password\|secret\|key" src/ --include="*.ts" --include="*.js"

# Verify non-root execution
docker run --rm followup-backend id

# Security scan (if available)
docker scout quickview followup-backend

# Run comprehensive security validation
./scripts/phase3-validation.sh
```

## 🐳 Docker & Containerization

### Quick Start with Docker

**Production Deployment:**

```bash
# Start production stack
docker-compose up -d

# Check service status
docker-compose ps

# View logs
docker-compose logs -f backend

# Access health check
curl http://localhost:3000/health
```

**Development Mode:**

```bash
# Start development environment with live reloading
docker-compose --profile dev up -d backend-dev

# Access development backend
curl http://localhost:3001/health
```

### Docker Architecture

The application uses a **multi-stage Docker build** for optimal performance:

- **Builder Stage**: Full development environment for compilation
- **Production Stage**: Minimal runtime with security hardening
- **Size**: Optimized to < 200MB production image
- **Security**: Runs as non-root user (nestjs:nodejs)
- **Health Checks**: Built-in health monitoring

### Container Management

```bash
# Build custom image
docker build -t followup-backend .

# Run container manually
docker run -d \
  --name followup-backend \
  -p 3000:3000 \
  -e DATABASE_URL="postgresql://followup_user:followup_password@host.docker.internal:5432/FollowUp" \
  followup-backend

# Stop and remove all services
docker-compose down

# Reset with fresh data
docker-compose down -v && docker-compose up -d

# View container resource usage
docker stats
```

### Service Configuration

**Available Services:**

- `postgres`: PostgreSQL database (port 5432)
- `backend`: Production API (port 3000)
- `backend-dev`: Development API with live reload (port 3001)

**Service Dependencies:**

- Backend waits for PostgreSQL health check
- Automatic database migration on startup
- Network isolation with `followup-network`

### Performance & Monitoring

```bash
# Monitor container performance
docker stats followup-backend

# Check container health
docker inspect followup-backend | grep Health

# View detailed logs
docker logs -f followup-backend

# Run performance tests
./scripts/test-docker.sh
```

## 📈 Performance

Performance optimizations:

- **Fastify adapter** for improved performance
- **Database connection pooling** via Prisma
- **Efficient query patterns** with proper indexing
- **Request/response compression**
- **Structured logging** for minimal overhead

### Container Performance

- **Multi-stage builds**: Optimized production images (~150-180MB)
- **Layer caching**: Efficient Docker build caching strategies
- **Resource limits**: Memory usage < 512MB under normal load
- **Startup time**: Container startup < 30 seconds
- **Health checks**: Optimized for fast service availability

### Performance Targets

| Metric            | Target       | Typical        |
| ----------------- | ------------ | -------------- |
| Build Time        | < 2 minutes  | ~1-2 minutes   |
| Docker Build      | < 5 minutes  | ~2-3 minutes   |
| Container Startup | < 30 seconds | ~15-20 seconds |
| Image Size        | < 200MB      | ~150-180MB     |
| Memory Usage      | < 512MB      | ~200-300MB     |

### Performance Monitoring

```bash
# Run performance benchmarks
./scripts/phase3-validation.sh

# Monitor running containers
docker stats

# Check build performance
time docker build -t followup-backend .

# Review performance logs
cat performance-metrics.log
```

## 🔄 Database

### Schema Management

- **Prisma migrations** for version-controlled schema changes
- **Database seeding** for development and testing
- **Type-safe database queries** with generated Prisma client

### Migrations

```bash
# Create new migration
pnpm db:migrate

# Deploy migrations (production)
pnpm db:migrate:deploy

# Reset database
pnpm db:reset
```

## 🤝 Contributing

### Development Standards

- **TypeScript** with strict type checking
- **ESLint** and **Prettier** for code quality
- **Conventional commits** for clear commit messages
- **Enhanced pre-commit hooks** to enforce quality standards
- **Comprehensive testing** required for new features
- **Docker-first development** for consistency

### Code Style

- Follow existing patterns and conventions
- Write tests for all new functionality
- Update documentation for API changes
- Use meaningful variable and function names
- Test Docker builds for infrastructure changes

### Git Workflow

1. **Create feature branch**

   ```bash
   git checkout -b feature/your-feature
   ```

2. **Make changes with Docker**

   ```bash
   # Start development environment
   docker-compose --profile dev up -d backend-dev

   # Make your changes...
   ```

3. **Test infrastructure**

   ```bash
   # Test build system
   ./scripts/test-build.sh

   # Test Docker infrastructure
   ./scripts/test-docker.sh

   # Run comprehensive validation
   ./scripts/phase3-validation.sh
   ```

4. **Commit changes**

   ```bash
   git add .
   git commit -m "feat: your feature description"
   # Enhanced pre-commit hooks will run automatically
   ```

5. **Create pull request**
   - Include Docker build verification
   - Provide performance impact assessment
   - Update documentation as needed

## 🐛 Troubleshooting

### Common Issues

1. **Database connection failed**
   - Ensure Docker services are running: `docker-compose up -d postgres`
   - Check DATABASE_URL in `.env` or docker-compose.yml
   - Verify PostgreSQL is accessible: `docker-compose ps postgres`
   - Check container logs: `docker-compose logs postgres`

2. **Docker build failures**
   - Ensure Docker daemon is running: `docker info`
   - Clean Docker cache: `docker system prune -f`
   - Check Dockerfile syntax and dependencies
   - Run build test: `./scripts/test-docker.sh`

3. **Container startup issues**
   - Check container logs: `docker-compose logs backend`
   - Verify health check: `curl http://localhost:3000/health`
   - Check port conflicts: `lsof -ti:3000 | xargs kill`
   - Restart services: `docker-compose restart backend`

4. **Pre-commit hook failures**
   - Install dependencies: `pnpm install`
   - Test hooks manually: `./scripts/test-hooks.sh`
   - Check lint-staged access: `pnpm exec lint-staged --help`
   - Verify git repository status: `git status`

5. **Build system errors**
   - Run build tests: `./scripts/test-build.sh`
   - Clean build: `pnpm run clean && pnpm run build`
   - Check Prisma client: `pnpm run db:generate`
   - Verify runtime: `node dist/main --help`

6. **Performance issues**
   - Monitor containers: `docker stats`
   - Check image size: `docker images followup-backend`
   - Run performance tests: `./scripts/phase3-validation.sh`
   - Review performance logs: `cat performance-metrics.log`

### Docker-Specific Troubleshooting

**Container won't start:**

```bash
# Check container status
docker-compose ps

# View detailed logs
docker-compose logs -f backend

# Restart specific service
docker-compose restart backend

# Rebuild and restart
docker-compose up -d --build backend
```

**Health checks failing:**

```bash
# Check health endpoint manually
curl -v http://localhost:3000/health

# Inspect container health
docker inspect backend | grep Health -A 10

# Run container diagnostics
docker exec backend node -e "console.log('Container is running')"
```

**Performance problems:**

```bash
# Monitor resource usage
docker stats --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}"

# Check container processes
docker exec backend ps aux

# Review container configuration
docker inspect backend | jq '.Config'
```

### Comprehensive Validation

Run the complete infrastructure validation:

```bash
./scripts/phase3-validation.sh
```

This will test:

- Git hooks functionality
- Build system reliability
- Docker infrastructure
- End-to-end workflows
- Performance benchmarks
- Security requirements

### Getting Help

- Check API documentation at `/api/docs`
- Run health check: `curl http://localhost:3000/health`
- View application logs: `docker-compose logs -f backend`
- Run infrastructure tests: `./scripts/test-docker.sh`
- Consult troubleshooting documentation in `docs/troubleshooting-guide.md`

## 📋 Roadmap

Future enhancements planned:

- **Authentication & Authorization** (JWT-based)
- **Rate limiting** for API protection
- **Caching layer** for performance
- **Task management features**
- **Collection management**
- **Real-time updates** via WebSockets

### Infrastructure Roadmap

- **Kubernetes deployment** for production scaling
- **CI/CD pipelines** with automated Docker builds
- **Container registry** integration
- **Monitoring & observability** (Prometheus/Grafana)
- **Security scanning** automation
- **Performance monitoring** dashboards

## 📄 License

MIT License - see LICENSE file for details.

## 👥 Team

For questions or support, contact the development team.

---

**Happy coding! 🚀**
