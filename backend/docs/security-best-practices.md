# Security Best Practices Guide

## Overview

This guide outlines comprehensive security best practices for the Task Management Foundation API, covering container security, application security, database protection, and deployment security measures.

## Table of Contents

1. [Security Architecture](#security-architecture)
2. [Container Security](#container-security)
3. [Application Security](#application-security)
4. [Database Security](#database-security)
5. [Network Security](#network-security)
6. [Authentication & Authorization](#authentication--authorization)
7. [Environment Security](#environment-security)
8. [Monitoring & Auditing](#monitoring--auditing)
9. [Security Testing](#security-testing)
10. [Incident Response](#incident-response)

---

## Security Architecture

### Security Layers

```
┌─────────────────────────────────────────────┐
│             Security Layers                 │
├─────────────────────────────────────────────┤
│ 1. Network Layer     │ Firewall, TLS, VPN   │
│ 2. Container Layer   │ Non-root, Isolation   │
│ 3. Application Layer │ Input Validation      │
│ 4. Database Layer    │ Access Control, Audit │
│ 5. Monitoring Layer  │ Logging, Alerting     │
└─────────────────────────────────────────────┘
```

### Security Principles

1. **Defense in Depth**: Multiple security layers
2. **Least Privilege**: Minimal access rights
3. **Zero Trust**: Verify every request
4. **Fail Secure**: Secure defaults on failure
5. **Security by Design**: Built-in security measures

### Risk Assessment Matrix

| Risk Level | Impact | Probability | Mitigation Priority |
| ---------- | ------ | ----------- | ------------------- |
| Critical   | High   | High        | Immediate           |
| High       | High   | Medium      | High                |
| Medium     | Medium | Medium      | Medium              |
| Low        | Low    | Low         | Low                 |

---

## Container Security

### Non-Root User Configuration

**Dockerfile Security:**

```dockerfile
# Create non-root user and group
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001 -G nodejs

# Set proper ownership for application files
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules

# Remove package managers to reduce attack surface
RUN npm uninstall -g pnpm npm && \
    rm -rf /usr/local/lib/node_modules/npm

# Switch to non-root user
USER nestjs

# Expose only necessary port
EXPOSE 3000

# Use proper signal handling
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main"]
```

### Image Security Hardening

**Alpine Linux Security:**

```dockerfile
# Use minimal Alpine base image
FROM node:18-alpine AS production

# Update packages and remove cache
RUN apk update && \
    apk upgrade && \
    apk add --no-cache dumb-init && \
    rm -rf /var/cache/apk/*

# Remove unnecessary packages
RUN apk del --purge \
    curl \
    wget \
    git \
    && rm -rf /tmp/*
```

**Security Scanning:**

```bash
# Scan Docker images for vulnerabilities
docker scout quickview followup-backend
docker scout cves followup-backend

# Alternative scanning tools
trivy image followup-backend
grype followup-backend

# Continuous scanning in CI/CD
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
  aquasec/trivy image followup-backend
```

### Container Runtime Security

**Security Configurations:**

```yaml
# docker-compose.yml security settings
version: '3.8'

services:
  backend:
    build: .
    # Security options
    cap_drop:
      - ALL
    cap_add:
      - NET_BIND_SERVICE # Only if binding to privileged ports
    read_only: true
    tmpfs:
      - /tmp:rw,nosuid,nodev,noexec,relatime,size=100M
    security_opt:
      - no-new-privileges:true
      - apparmor:docker-default
    # Resource limits
    deploy:
      resources:
        limits:
          memory: 512M
          cpus: '0.5'
    # User specification
    user: '1001:1001'
    # Network security
    networks:
      - followup-network
```

### Container Monitoring

```bash
# Monitor running containers for security issues
docker exec backend ps aux
docker exec backend netstat -tuln
docker exec backend id

# Check for suspicious processes
docker exec backend top
docker exec backend ls -la /proc/*/exe

# Monitor file system changes
docker diff backend
```

---

## Application Security

### Input Validation & Sanitization

**NestJS Validation:**

```typescript
import {
  IsEmail,
  IsString,
  IsNotEmpty,
  Length,
  Matches,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  @Transform(({ value }) => value.toLowerCase().trim())
  email: string;

  @IsString()
  @IsNotEmpty()
  @Length(2, 50)
  @Matches(/^[a-zA-Z\s]+$/, {
    message: 'Name can only contain letters and spaces',
  })
  name: string;

  @IsString()
  @Length(8, 128)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      'Password must contain uppercase, lowercase, number, and special character',
  })
  password: string;
}
```

**Global Validation Pipe:**

```typescript
// main.ts
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true, // Remove non-whitelisted properties
    forbidNonWhitelisted: true, // Throw error for non-whitelisted properties
    transform: true, // Transform payloads to DTO instances
    transformOptions: {
      enableImplicitConversion: true,
    },
  }),
);
```

### SQL Injection Prevention

**Prisma Query Security:**

```typescript
// ✅ Safe - Using Prisma's type-safe queries
async findUserByEmail(email: string) {
  return this.prisma.user.findUnique({
    where: { email }, // Automatically parameterized
  });
}

// ✅ Safe - Using parameterized raw queries when needed
async customQuery(userId: number) {
  return this.prisma.$queryRaw`
    SELECT * FROM "User"
    WHERE id = ${userId}
  `;
}

// ❌ Dangerous - Never do this
async unsafeQuery(userInput: string) {
  return this.prisma.$queryRawUnsafe(`
    SELECT * FROM "User" WHERE name = '${userInput}'
  `);
}
```

### XSS Protection

**Response Sanitization:**

```typescript
import * as helmet from 'helmet';
import * as xss from 'xss';

// Apply helmet for security headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  }),
);

// Custom XSS filter for user content
@Transform(({ value }) =>
  xss(value, {
    whiteList: {}, // No HTML tags allowed
    stripIgnoreTag: true,
    stripIgnoreTagBody: ['script'],
  }),
)
export class SanitizedContent {
  @IsString()
  content: string;
}
```

### Error Handling Security

**Secure Error Responses:**

```typescript
// Exception filter for production
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    let status = 500;
    let message = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();

      // Only expose safe error messages in production
      if (process.env.NODE_ENV === 'production') {
        message = status < 500 ? exception.message : 'Internal server error';
      } else {
        message = exception.message;
      }
    }

    // Log error details (but don't expose to client)
    console.error('Exception:', exception);

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
    });
  }
}
```

---

## Database Security

### PostgreSQL Security Configuration

**Database Security Settings:**

```sql
-- postgresql.conf security settings
ssl = on
ssl_cert_file = 'server.crt'
ssl_key_file = 'server.key'
ssl_ca_file = 'ca.crt'

-- Authentication settings
password_encryption = 'scram-sha-256'
max_connections = 100

-- Logging for audit
log_statement = 'mod'
log_min_duration_statement = 1000
log_connections = on
log_disconnections = on
log_hostname = on
```

**Database User Security:**

```sql
-- Create limited database user
CREATE USER followup_user WITH ENCRYPTED PASSWORD 'strong_password_here';

-- Grant minimal required permissions
GRANT CONNECT ON DATABASE "FollowUp" TO followup_user;
GRANT USAGE ON SCHEMA public TO followup_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO followup_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO followup_user;

-- Prevent privilege escalation
ALTER USER followup_user NOSUPERUSER NOCREATEDB NOCREATEROLE;
```

### Connection Security

**Secure Connection Strings:**

```env
# Production database URL with SSL
DATABASE_URL="postgresql://followup_user:password@postgres:5432/FollowUp?sslmode=require&connect_timeout=10&application_name=followup-api"

# Connection pool security
DATABASE_CONNECTION_LIMIT=10
DATABASE_POOL_TIMEOUT=20000
```

**Prisma Security Configuration:**

```typescript
// Database service with security features
@Injectable()
export class DatabaseService extends PrismaClient {
  constructor() {
    super({
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
      log: [
        { level: 'query', emit: 'event' },
        { level: 'error', emit: 'stdout' },
        { level: 'warn', emit: 'stdout' },
      ],
    });

    // Log slow queries for security monitoring
    this.$on('query', e => {
      if (e.duration > 1000) {
        console.warn(`Slow query detected: ${e.query} (${e.duration}ms)`);
      }
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

### Database Backup Security

```bash
# Encrypted database backups
docker-compose exec postgres pg_dump -U followup_user FollowUp | \
  gpg --symmetric --cipher-algo AES256 --compress-algo 1 --compress-level 9 \
  > backup_$(date +%Y%m%d).sql.gpg

# Secure backup storage
aws s3 cp backup_$(date +%Y%m%d).sql.gpg s3://secure-backups/ \
  --server-side-encryption AES256
```

---

## Network Security

### Docker Network Isolation

**Secure Network Configuration:**

```yaml
# docker-compose.yml network security
version: '3.8'

networks:
  followup-network:
    driver: bridge
    driver_opts:
      encrypted: 'true'
    ipam:
      config:
        - subnet: 172.20.0.0/16
          ip_range: 172.20.240.0/20

services:
  postgres:
    networks:
      followup-network:
        ipv4_address: 172.20.240.10
    # Only expose to internal network
    expose:
      - '5432'

  backend:
    networks:
      followup-network:
        ipv4_address: 172.20.240.20
    # Only expose necessary ports
    ports:
      - '3000:3000'
```

### TLS/SSL Configuration

**HTTPS Configuration:**

```typescript
// HTTPS setup for production
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter } from '@nestjs/platform-fastify';
import * as fs from 'fs';

async function bootstrap() {
  const httpsOptions = {
    key: fs.readFileSync('./ssl/private.key'),
    cert: fs.readFileSync('./ssl/certificate.crt'),
    ca: fs.readFileSync('./ssl/ca.crt'),
  };

  const app = await NestFactory.create(
    AppModule,
    new FastifyAdapter({ https: httpsOptions }),
  );

  // Force HTTPS
  app.use((req, res, next) => {
    if (!req.secure && req.get('x-forwarded-proto') !== 'https') {
      return res.redirect(`https://${req.get('host')}${req.url}`);
    }
    next();
  });

  await app.listen(3000, '0.0.0.0');
}
```

### Firewall Configuration

```bash
# Docker firewall rules (iptables)
sudo iptables -A INPUT -p tcp --dport 3000 -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 5432 -j DROP  # Block external DB access

# Application-level rate limiting
npm install @nestjs/throttler

# Rate limiting configuration
@Module({
  imports: [
    ThrottlerModule.forRoot({
      ttl: 60,
      limit: 10,
    }),
  ],
})
export class AppModule {}
```

---

## Authentication & Authorization

### JWT Security Implementation

**Secure JWT Configuration:**

```typescript
// JWT module configuration
@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: {
        expiresIn: '15m',
        issuer: 'followup-api',
        audience: 'followup-clients',
      },
    }),
  ],
})
export class AuthModule {}

// JWT strategy with validation
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
      issuer: 'followup-api',
      audience: 'followup-clients',
    });
  }

  async validate(payload: any) {
    // Additional validation logic
    const user = await this.userService.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }
    return user;
  }
}
```

### Password Security

**Password Hashing:**

```typescript
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  private readonly saltRounds = 12;

  async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(this.saltRounds);
    return bcrypt.hash(password, salt);
  }

  async validatePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  // Implement account lockout after failed attempts
  async validateUser(email: string, password: string) {
    const user = await this.userService.findByEmail(email);

    if (user.failedLoginAttempts >= 5) {
      throw new UnauthorizedException(
        'Account locked due to multiple failed attempts',
      );
    }

    const isValid = await this.validatePassword(password, user.password);

    if (!isValid) {
      await this.userService.incrementFailedAttempts(user.id);
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.userService.resetFailedAttempts(user.id);
    return user;
  }
}
```

### Role-Based Access Control (RBAC)

```typescript
// RBAC implementation
export enum Role {
  ADMIN = 'admin',
  USER = 'user',
  READONLY = 'readonly',
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.roles?.includes(role));
  }
}

// Usage in controllers
@Post()
@Roles(Role.ADMIN)
@UseGuards(JwtAuthGuard, RolesGuard)
async createUser(@Body() createUserDto: CreateUserDto) {
  return this.userService.create(createUserDto);
}
```

---

## Environment Security

### Secrets Management

**Environment Variables Security:**

```bash
# Use Docker secrets in production
echo "super_secret_password" | docker secret create db_password -

# Reference secrets in docker-compose.yml
version: '3.8'

secrets:
  db_password:
    external: true
  jwt_secret:
    external: true

services:
  backend:
    secrets:
      - db_password
      - jwt_secret
    environment:
      - DATABASE_URL=postgresql://user:$(cat /run/secrets/db_password)@postgres:5432/db
      - JWT_SECRET_FILE=/run/secrets/jwt_secret
```

**Configuration Validation:**

```typescript
// Environment validation schema
import * as Joi from 'joi';

export const configValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').required(),
  PORT: Joi.number().default(3000),
  DATABASE_URL: Joi.string().required(),
  JWT_SECRET: Joi.string().min(32).required(),
  CORS_ORIGIN: Joi.alternatives()
    .try(Joi.string(), Joi.array().items(Joi.string()))
    .default('*'),
});

// Validate on startup
@Module({
  imports: [
    ConfigModule.forRoot({
      validationSchema: configValidationSchema,
      validationOptions: {
        allowUnknown: true,
        abortEarly: false,
      },
    }),
  ],
})
export class AppModule {}
```

### File System Security

```bash
# Set proper file permissions
chmod 600 .env
chmod 700 scripts/
chmod 755 public/

# Ensure proper ownership
chown -R nestjs:nodejs /app
find /app -type f -exec chmod 644 {} \;
find /app -type d -exec chmod 755 {} \;
```

---

## Monitoring & Auditing

### Security Logging

**Comprehensive Audit Logging:**

```typescript
// Audit interceptor
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, ip, user } = request;
    const userAgent = request.get('user-agent') || '';

    const startTime = Date.now();

    return next.handle().pipe(
      tap(() => {
        const responseTime = Date.now() - startTime;
        const auditLog = {
          timestamp: new Date().toISOString(),
          method,
          url,
          ip,
          userAgent,
          userId: user?.id,
          responseTime,
          status: 'success',
        };

        // Log to secure audit log
        this.auditLogger.log(JSON.stringify(auditLog));
      }),
      catchError(error => {
        const responseTime = Date.now() - startTime;
        const auditLog = {
          timestamp: new Date().toISOString(),
          method,
          url,
          ip,
          userAgent,
          userId: user?.id,
          responseTime,
          status: 'error',
          error: error.message,
        };

        this.auditLogger.error(JSON.stringify(auditLog));
        throw error;
      }),
    );
  }
}
```

### Security Monitoring Commands

```bash
# Monitor for security events
docker-compose logs backend | grep -E "(WARN|ERROR|SECURITY|FAILED|UNAUTHORIZED)"

# Monitor file system changes
docker exec backend find /app -name "*.js" -mtime -1

# Monitor network connections
docker exec backend netstat -tuln
docker exec backend ss -tuln

# Monitor processes
docker exec backend ps aux | grep -v "node dist/main"

# Monitor resource usage
docker stats --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.PIDs}}"
```

### Intrusion Detection

```bash
# Basic intrusion detection script
#!/bin/bash
# security-monitor.sh

LOG_FILE="/var/log/security-monitor.log"

# Monitor failed login attempts
docker-compose logs backend | grep "FAILED_LOGIN" | tail -10 | while read line; do
    echo "$(date): Failed login detected: $line" >> $LOG_FILE
done

# Monitor unusual network activity
docker exec backend ss -tuln | awk 'NR>1 && $5 !~ /:3000$/ && $5 !~ /:5432$/ {
    print "$(date): Unusual network connection: " $0
}' >> $LOG_FILE

# Monitor file changes
docker exec backend find /app -name "*.js" -mtime -1 | while read file; do
    echo "$(date): File changed: $file" >> $LOG_FILE
done
```

---

## Security Testing

### Automated Security Testing

**Security Test Suite:**

```bash
#!/bin/bash
# security-tests.sh

echo "Running security test suite..."

# 1. Container security scan
echo "Scanning container for vulnerabilities..."
docker scout cves followup-backend

# 2. Dependency security audit
echo "Auditing dependencies..."
pnpm audit

# 3. Test for common vulnerabilities
echo "Testing for SQL injection..."
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Robert"; DROP TABLE users;--"}'

echo "Testing for XSS..."
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"<script>alert(1)</script>"}'

# 4. Authentication tests
echo "Testing authentication endpoints..."
curl -X GET http://localhost:3000/api/protected-endpoint

# 5. Rate limiting tests
echo "Testing rate limiting..."
for i in {1..20}; do
  curl -X GET http://localhost:3000/api/users &
done
wait

echo "Security tests completed."
```

### Penetration Testing

```bash
# Basic penetration testing commands
# (Use responsibly and only on your own systems)

# Port scanning
nmap -sS -O localhost

# Web application testing
nikto -h http://localhost:3000

# SQL injection testing
sqlmap -u "http://localhost:3000/api/users?id=1" --batch

# SSL/TLS testing
sslscan localhost:3000
```

---

## Incident Response

### Security Incident Playbook

**1. Immediate Response (First 15 minutes):**

```bash
# Isolate affected containers
docker-compose stop backend

# Preserve evidence
docker logs backend > incident-$(date +%Y%m%d_%H%M%S).log
docker exec postgres pg_dump -U followup_user FollowUp > db-backup-incident.sql

# Check for persistent threats
docker exec postgres psql -U followup_user -d FollowUp -c "SELECT * FROM pg_stat_activity;"
```

**2. Investigation (First hour):**

```bash
# Analyze logs for attack patterns
grep -E "(FAILED|ERROR|UNAUTHORIZED|SUSPICIOUS)" incident-*.log

# Check file integrity
docker exec backend find /app -type f -exec md5sum {} \; > file-hashes.txt

# Network forensics
docker exec backend netstat -tuln > network-connections.txt
```

**3. Containment & Recovery:**

```bash
# Update secrets immediately
docker secret rm db_password jwt_secret
echo "new_secure_password" | docker secret create db_password -
echo "new_jwt_secret_key" | docker secret create jwt_secret -

# Rebuild containers with latest security patches
docker-compose down
docker-compose build --no-cache
docker-compose up -d

# Verify system integrity
./scripts/phase3-validation.sh
```

### Security Contact Information

```yaml
# security-contacts.yml
security_team:
  email: security@company.com
  phone: '+1-555-SECURITY'
  escalation_manager: manager@company.com

incident_response:
  priority_1: '< 15 minutes'
  priority_2: '< 1 hour'
  priority_3: '< 24 hours'

external_resources:
  cert_coordination: cert@cert.org
  law_enforcement: contact_local_authorities
```

---

## Security Checklist

### Container Security ✓

- [ ] Non-root user configured (nestjs:nodejs)
- [ ] Minimal base image (Alpine Linux)
- [ ] Security scanning enabled
- [ ] Resource limits configured
- [ ] Read-only filesystem where possible
- [ ] Secrets management implemented
- [ ] Regular image updates scheduled

### Application Security ✓

- [ ] Input validation on all endpoints
- [ ] SQL injection protection enabled
- [ ] XSS prevention measures in place
- [ ] Secure error handling implemented
- [ ] HTTPS enforced
- [ ] Security headers configured
- [ ] Rate limiting enabled

### Database Security ✓

- [ ] Database user with minimal privileges
- [ ] SSL/TLS enabled for connections
- [ ] Audit logging enabled
- [ ] Regular security updates applied
- [ ] Encrypted backups configured
- [ ] Access monitoring in place

### Network Security ✓

- [ ] Network isolation configured
- [ ] Firewall rules applied
- [ ] TLS/SSL certificates valid
- [ ] Service mesh security (if applicable)
- [ ] Network monitoring enabled

### Authentication & Authorization ✓

- [ ] Strong password policies enforced
- [ ] JWT security best practices followed
- [ ] Role-based access control implemented
- [ ] Account lockout mechanisms in place
- [ ] Session management secured
- [ ] Multi-factor authentication ready

### Monitoring & Incident Response ✓

- [ ] Security logging comprehensive
- [ ] Intrusion detection configured
- [ ] Incident response plan documented
- [ ] Security contacts updated
- [ ] Regular security testing scheduled
- [ ] Backup and recovery tested

---

This security guide provides a comprehensive foundation for protecting the Task Management Foundation API. Regular security reviews and updates should be conducted to maintain security posture as threats evolve.
