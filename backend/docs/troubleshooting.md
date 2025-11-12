# Troubleshooting Guide

This guide covers common issues you might encounter when developing with the Task Management Foundation API.

## 🚨 Common Issues

### Database Connection Issues

#### Problem: `Database connection failed`

```
Error: P1001: Can't reach database server at localhost:5432
```

**Solutions:**

1. **Check Docker services**

   ```bash
   docker-compose ps
   # Should show postgresql service as "Up"
   ```

2. **Restart Docker services**

   ```bash
   pnpm run dev:docker:reset
   ```

3. **Verify DATABASE_URL**

   ```bash
   # Check your .env file
   cat .env | grep DATABASE_URL
   ```

4. **Check PostgreSQL container logs**
   ```bash
   docker-compose logs postgresql
   ```

#### Problem: `Database schema is not up to date`

```
Error: The database schema is not up to date
```

**Solutions:**

1. **Run migrations**

   ```bash
   pnpm run db:migrate
   ```

2. **Reset database (development only)**
   ```bash
   pnpm run db:reset
   ```

### Application Startup Issues

#### Problem: `Port 3000 is already in use`

```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solutions:**

1. **Change port in .env**

   ```env
   PORT=3001
   ```

2. **Kill existing process**

   ```bash
   # Find process using port 3000
   lsof -ti:3000

   # Kill the process
   lsof -ti:3000 | xargs kill
   ```

3. **Use different port temporarily**
   ```bash
   PORT=3001 pnpm run start:dev
   ```

#### Problem: `Environment validation failed`

```
Error: An instance of EnvironmentVariables has failed the validation
```

**Solutions:**

1. **Check required environment variables**

   ```bash
   # Copy example file
   cp .env.example .env

   # Edit with your values
   nano .env
   ```

2. **Verify all required variables are set**
   - DATABASE_URL
   - PORT
   - NODE_ENV
   - CORS_ORIGIN
   - JWT_SECRET
   - JWT_EXPIRES_IN
   - APP_NAME
   - APP_VERSION

### Development Issues

#### Problem: `Prisma client not generated`

```
Error: PrismaClient is unable to be run in the browser
```

**Solutions:**

1. **Generate Prisma client**

   ```bash
   pnpm run db:generate
   ```

2. **Reinstall dependencies**
   ```bash
   rm -rf node_modules
   pnpm install
   pnpm run db:generate
   ```

#### Problem: `Hot reload not working`

**Solutions:**

1. **Restart development server**

   ```bash
   # Stop with Ctrl+C, then restart
   pnpm run start:dev
   ```

2. **Clear dist folder**

   ```bash
   pnpm run clean
   pnpm run start:dev
   ```

3. **Check file watching limits (Linux)**
   ```bash
   echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
   sudo sysctl -p
   ```

### Testing Issues

#### Problem: `Tests timing out`

```
Error: Timeout - Async callback was not invoked within the 5000ms timeout
```

**Solutions:**

1. **Increase Jest timeout**

   ```javascript
   // In test files
   jest.setTimeout(30000);
   ```

2. **Check test database connection**

   ```bash
   # Ensure test database is running
   NODE_ENV=test pnpm run test
   ```

3. **Clear test cache**
   ```bash
   pnpm run test --clearCache
   ```

#### Problem: `Test database conflicts`

```
Error: Database "test_db" already exists
```

**Solutions:**

1. **Use test environment variables**

   ```bash
   # Create .env.test
   DATABASE_URL="postgresql://test:test@localhost:5432/test_db_unique"
   ```

2. **Clean test database**
   ```bash
   # In test setup
   await prisma.$executeRaw`DROP SCHEMA IF EXISTS public CASCADE;`
   await prisma.$executeRaw`CREATE SCHEMA public;`
   ```

### Build Issues

#### Problem: `TypeScript compilation errors`

```
Error: TS2339: Property 'x' does not exist on type 'y'
```

**Solutions:**

1. **Update type definitions**

   ```bash
   pnpm add -D @types/node
   ```

2. **Check tsconfig.json**

   ```json
   {
     "compilerOptions": {
       "strict": true,
       "exactOptionalPropertyTypes": false
     }
   }
   ```

3. **Regenerate Prisma types**
   ```bash
   pnpm run db:generate
   ```

#### Problem: `ESLint errors preventing build`

**Solutions:**

1. **Auto-fix ESLint issues**

   ```bash
   pnpm run lint
   ```

2. **Check specific rules**

   ```bash
   pnpm run lint:check
   ```

3. **Disable specific rules (temporary)**
   ```typescript
   // eslint-disable-next-line @typescript-eslint/no-explicit-any
   const data: any = response;
   ```

### Docker Issues

#### Problem: `Docker compose fails to start`

```
Error: Cannot start service postgres: driver failed programming external connectivity
```

**Solutions:**

1. **Check port conflicts**

   ```bash
   # Check what's using port 5432
   lsof -i :5432
   ```

2. **Change PostgreSQL port**

   ```yaml
   # In docker-compose.yml
   ports:
     - '5433:5432'
   ```

3. **Reset Docker**
   ```bash
   docker system prune -a
   pnpm run dev:docker:reset
   ```

#### Problem: `Volume permission issues`

```
Error: permission denied while trying to connect to the Docker daemon socket
```

**Solutions:**

1. **Add user to docker group (Linux)**

   ```bash
   sudo usermod -aG docker $USER
   # Log out and back in
   ```

2. **Use sudo (temporary)**

   ```bash
   sudo docker-compose up -d
   ```

3. **Fix Docker socket permissions**
   ```bash
   sudo chmod 666 /var/run/docker.sock
   ```

### Performance Issues

#### Problem: `Slow API responses`

**Solutions:**

1. **Check database queries**

   ```typescript
   // Enable Prisma query logging
   const prisma = new PrismaClient({
     log: ['query', 'info', 'warn', 'error'],
   });
   ```

2. **Add database indexes**

   ```prisma
   model User {
     email String @unique
     @@index([email])
   }
   ```

3. **Monitor memory usage**
   ```bash
   # Check Node.js memory usage
   node --max-old-space-size=4096 dist/main.js
   ```

#### Problem: `High memory usage`

**Solutions:**

1. **Check for memory leaks**

   ```bash
   # Use Node.js built-in profiler
   node --inspect dist/main.js
   ```

2. **Optimize database connections**
   ```typescript
   // Limit connection pool
   const prisma = new PrismaClient({
     datasources: {
       db: {
         url: process.env.DATABASE_URL + '?connection_limit=10',
       },
     },
   });
   ```

## 🔍 Debugging Tips

### Enable Debug Logging

1. **Development environment**

   ```bash
   DEBUG=* pnpm run start:dev
   ```

2. **Specific modules**
   ```bash
   DEBUG=prisma:query pnpm run start:dev
   ```

### Database Debugging

1. **Open Prisma Studio**

   ```bash
   pnpm run db:studio
   ```

2. **Raw SQL queries**

   ```typescript
   const result =
     await prisma.$queryRaw`SELECT * FROM users WHERE id = ${userId}`;
   ```

3. **Query logging**

   ```typescript
   const prisma = new PrismaClient({
     log: [
       { emit: 'event', level: 'query' },
       { emit: 'stdout', level: 'error' },
       { emit: 'stdout', level: 'info' },
       { emit: 'stdout', level: 'warn' },
     ],
   });

   prisma.$on('query', e => {
     console.log('Query: ' + e.query);
     console.log('Duration: ' + e.duration + 'ms');
   });
   ```

### API Debugging

1. **Use curl for testing**

   ```bash
   # Test health endpoint
   curl -X GET http://localhost:3000/api/health

   # Test user creation
   curl -X POST http://localhost:3000/api/users \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","name":"Test User"}'
   ```

2. **Check request/response headers**
   ```bash
   curl -v http://localhost:3000/api/health
   ```

## 📞 Getting Help

If you're still experiencing issues:

1. **Check the logs**

   ```bash
   # Application logs
   pnpm run start:dev

   # Docker logs
   docker-compose logs -f

   # Database logs
   docker-compose logs postgresql
   ```

2. **Run health check**

   ```bash
   pnpm run health
   ```

3. **Verify setup**

   ```bash
   # Check all systems
   pnpm run check
   ```

4. **Create minimal reproduction**
   - Start with a fresh environment
   - Follow setup steps exactly
   - Document the exact error message

5. **Contact the team**
   - Include error messages
   - Provide system information
   - Share relevant logs

Remember: Most issues are environment-related and can be resolved by following the setup instructions carefully and ensuring all dependencies are properly installed.
