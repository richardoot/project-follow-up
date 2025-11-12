#!/bin/bash

# Automated Development Setup Validation Script
# Phase 4.3: Comprehensive setup verification and troubleshooting

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m' # No Color

# Track overall status
OVERALL_STATUS=0
CRITICAL_FAILURES=0
WARNINGS=0

# Function to print colored output
print_status() {
    local status=$1
    local message=$2
    
    case $status in
        "SUCCESS")
            echo -e "${GREEN}✓ $message${NC}"
            ;;
        "FAILURE")
            echo -e "${RED}✗ $message${NC}"
            OVERALL_STATUS=1
            CRITICAL_FAILURES=$((CRITICAL_FAILURES + 1))
            ;;
        "WARNING")
            echo -e "${YELLOW}⚠ $message${NC}"
            WARNINGS=$((WARNINGS + 1))
            ;;
        "INFO")
            echo -e "${BLUE}ℹ $message${NC}"
            ;;
        "HEADER")
            echo -e "${PURPLE}=== $message ===${NC}"
            ;;
        *)
            echo "$message"
            ;;
    esac
}

# Function to check command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check file exists
file_exists() {
    [ -f "$1" ]
}

# Function to check directory exists
dir_exists() {
    [ -d "$1" ]
}

# Function to check if service is running on port
port_in_use() {
    local port=$1
    if command_exists lsof; then
        lsof -i ":$port" >/dev/null 2>&1
    else
        netstat -an | grep ":$port " >/dev/null 2>&1
    fi
}

print_status "HEADER" "Development Environment Validation"
echo "Starting comprehensive setup validation..."
echo "This script checks prerequisites, configuration, build process, and runtime environment"
echo

# Section 1: Prerequisites Check
print_status "HEADER" "Section 1: Prerequisites Check"

# Node.js version check
if command_exists node; then
    NODE_VERSION=$(node --version)
    print_status "SUCCESS" "Node.js installed: $NODE_VERSION"
    
    # Check if version is 18+
    NODE_MAJOR=$(echo $NODE_VERSION | sed 's/v//' | cut -d. -f1)
    if [ "$NODE_MAJOR" -ge 18 ]; then
        print_status "SUCCESS" "Node.js version is compatible (>= 18)"
    else
        print_status "FAILURE" "Node.js version is too old. Required: 18+, Found: $NODE_VERSION"
    fi
else
    print_status "FAILURE" "Node.js not found. Install Node.js 18+ from https://nodejs.org"
fi

# pnpm version check
if command_exists pnpm; then
    PNPM_VERSION=$(pnpm --version)
    print_status "SUCCESS" "pnpm installed: $PNPM_VERSION"
else
    print_status "FAILURE" "pnpm not found. Install with: npm install -g pnpm"
fi

# Docker check
if command_exists docker; then
    DOCKER_VERSION=$(docker --version)
    print_status "SUCCESS" "Docker installed: $DOCKER_VERSION"
    
    # Check if Docker daemon is running
    if docker info >/dev/null 2>&1; then
        print_status "SUCCESS" "Docker daemon is running"
    else
        print_status "WARNING" "Docker daemon not running. Start Docker Desktop or run 'sudo systemctl start docker'"
    fi
else
    print_status "FAILURE" "Docker not found. Install from https://docker.com"
fi

# Git check
if command_exists git; then
    GIT_VERSION=$(git --version)
    print_status "SUCCESS" "Git installed: $GIT_VERSION"
else
    print_status "FAILURE" "Git not found. Install Git from https://git-scm.com"
fi

echo

# Section 2: Project Structure and Dependencies
print_status "HEADER" "Section 2: Project Structure and Dependencies"

# Check if we're in the right directory
if file_exists "package.json"; then
    print_status "SUCCESS" "Found package.json - in correct project directory"
else
    print_status "FAILURE" "package.json not found. Run this script from the backend directory"
    exit 1
fi

# Check key configuration files
FILES_TO_CHECK=(
    "package.json:Package configuration"
    "tsconfig.json:TypeScript configuration"
    "nest-cli.json:NestJS CLI configuration"
    ".husky/pre-commit:Pre-commit hook"
    "prisma/schema.prisma:Prisma schema"
    "docker-compose.yml:Docker Compose configuration"
)

for item in "${FILES_TO_CHECK[@]}"; do
    file="${item%%:*}"
    description="${item##*:}"
    
    if file_exists "$file"; then
        print_status "SUCCESS" "$description found: $file"
    else
        print_status "FAILURE" "$description missing: $file"
    fi
done

# Check node_modules
if dir_exists "node_modules"; then
    print_status "SUCCESS" "Dependencies directory exists"
    
    # Check key dependencies
    KEY_DEPS=(
        "node_modules/.bin/nest:NestJS CLI"
        "node_modules/@nestjs/core:NestJS Core"
        "node_modules/@prisma/client:Prisma Client"
        "node_modules/typescript:TypeScript"
        "node_modules/lint-staged:Lint-staged"
    )
    
    for item in "${KEY_DEPS[@]}"; do
        dep="${item%%:*}"
        description="${item##*:}"
        
        if [ -e "$dep" ]; then
            print_status "SUCCESS" "$description available"
        else
            print_status "WARNING" "$description missing - may need 'pnpm install'"
        fi
    done
else
    print_status "FAILURE" "Dependencies not installed. Run: pnpm install"
fi

# Check pnpm-lock.yaml
if file_exists "pnpm-lock.yaml"; then
    print_status "SUCCESS" "pnpm lock file exists"
else
    print_status "WARNING" "pnpm-lock.yaml missing - dependencies may not be locked"
fi

echo

# Section 3: Environment Configuration
print_status "HEADER" "Section 3: Environment Configuration"

# Check environment files
if file_exists ".env"; then
    print_status "SUCCESS" "Environment file exists: .env"
    
    # Check for sensitive data patterns (basic check)
    if grep -q "password\|secret\|key" .env 2>/dev/null; then
        print_status "INFO" "Environment contains sensitive data - ensure .env is in .gitignore"
    fi
else
    print_status "WARNING" "No .env file found - may need environment setup"
fi

# Check .gitignore
if file_exists ".gitignore" && grep -q ".env" .gitignore; then
    print_status "SUCCESS" "Environment files properly excluded from git"
else
    print_status "WARNING" ".env files may not be properly excluded from git"
fi

echo

# Section 4: Database Setup
print_status "HEADER" "Section 4: Database Setup"

# Check if PostgreSQL container is running
if command_exists docker; then
    if docker ps | grep -q postgres; then
        print_status "SUCCESS" "PostgreSQL container is running"
        
        # Test database connection
        if docker exec -t $(docker ps | grep postgres | awk '{print $1}') psql -U postgres -d project_follow_up -c "SELECT 1;" >/dev/null 2>&1; then
            print_status "SUCCESS" "Database connection successful"
        else
            print_status "WARNING" "Database exists but connection failed - may need migrations"
        fi
    else
        print_status "WARNING" "PostgreSQL container not running. Start with: pnpm run dev:docker:up"
    fi
else
    print_status "WARNING" "Cannot check database - Docker not available"
fi

# Check for migration files
if dir_exists "prisma/migrations"; then
    MIGRATION_COUNT=$(find prisma/migrations -name "*.sql" | wc -l)
    if [ "$MIGRATION_COUNT" -gt 0 ]; then
        print_status "SUCCESS" "Database migrations exist ($MIGRATION_COUNT files)"
    else
        print_status "WARNING" "No migration files found"
    fi
else
    print_status "WARNING" "Migrations directory not found"
fi

echo

# Section 5: Build Process Validation
print_status "HEADER" "Section 5: Build Process Validation"

# Check if previous build artifacts exist
if dir_exists "dist"; then
    print_status "INFO" "Previous build artifacts found"
    DIST_FILE_COUNT=$(find dist -name "*.js" | wc -l)
    if [ "$DIST_FILE_COUNT" -gt 0 ]; then
        print_status "SUCCESS" "Build output contains $DIST_FILE_COUNT JavaScript files"
    else
        print_status "WARNING" "Build output directory exists but appears empty"
    fi
else
    print_status "INFO" "No previous build artifacts (will be created during build)"
fi

# Test TypeScript compilation
if command_exists npx && [ -f "node_modules/.bin/tsc" ]; then
    print_status "INFO" "Testing TypeScript compilation..."
    if npx tsc --noEmit >/dev/null 2>&1; then
        print_status "SUCCESS" "TypeScript compilation check passed"
    else
        print_status "FAILURE" "TypeScript compilation errors found. Run 'npx tsc --noEmit' for details"
    fi
else
    print_status "WARNING" "Cannot test TypeScript compilation - dependencies may not be installed"
fi

echo

# Section 6: Application Runtime Testing
print_status "HEADER" "Section 6: Application Runtime Testing"

# Check if application is currently running
if port_in_use 3000; then
    print_status "INFO" "Port 3000 is in use - application may already be running"
    
    # Test health endpoint
    if command_exists curl; then
        if curl -s --connect-timeout 5 http://localhost:3000/health >/dev/null 2>&1; then
            print_status "SUCCESS" "Application is responding on port 3000"
            
            # Test API endpoints
            if curl -s --connect-timeout 5 http://localhost:3000/users >/dev/null 2>&1; then
                print_status "SUCCESS" "API endpoints are accessible"
            else
                print_status "WARNING" "Health endpoint works but API endpoints may have issues"
            fi
        else
            print_status "WARNING" "Port 3000 in use but application not responding to health checks"
        fi
    else
        print_status "WARNING" "curl not available - cannot test API endpoints"
    fi
else
    print_status "INFO" "Application not currently running - this is normal"
fi

echo

# Section 7: Testing Infrastructure
print_status "HEADER" "Section 7: Testing Infrastructure"

# Check Jest configuration
if file_exists "jest.config.js"; then
    print_status "SUCCESS" "Jest configuration found"
else
    print_status "WARNING" "Jest configuration not found"
fi

# Check E2E test configuration
if file_exists "test/jest-e2e.json"; then
    print_status "SUCCESS" "E2E test configuration found"
else
    print_status "WARNING" "E2E test configuration not found"
fi

# Check test files exist
TEST_DIRS=("test/unit" "test/integration" "test/e2e")
for dir in "${TEST_DIRS[@]}"; do
    if dir_exists "$dir"; then
        TEST_COUNT=$(find "$dir" -name "*.spec.ts" -o -name "*.test.ts" | wc -l)
        if [ "$TEST_COUNT" -gt 0 ]; then
            print_status "SUCCESS" "$dir contains $TEST_COUNT test files"
        else
            print_status "WARNING" "$dir exists but contains no test files"
        fi
    else
        print_status "WARNING" "Test directory not found: $dir"
    fi
done

echo

# Section 8: Code Quality Tools
print_status "HEADER" "Section 8: Code Quality Tools"

# Check ESLint configuration
ESLINT_CONFIGS=(".eslintrc.js" ".eslintrc.json" ".eslintrc.yml")
ESLINT_FOUND=false
for config in "${ESLINT_CONFIGS[@]}"; do
    if file_exists "$config"; then
        print_status "SUCCESS" "ESLint configuration found: $config"
        ESLINT_FOUND=true
        break
    fi
done

if [ "$ESLINT_FOUND" = false ]; then
    if grep -q "eslintConfig" package.json 2>/dev/null; then
        print_status "SUCCESS" "ESLint configuration found in package.json"
    else
        print_status "WARNING" "ESLint configuration not found"
    fi
fi

# Check Prettier configuration
PRETTIER_CONFIGS=(".prettierrc" ".prettierrc.js" ".prettierrc.json")
PRETTIER_FOUND=false
for config in "${PRETTIER_CONFIGS[@]}"; do
    if file_exists "$config"; then
        print_status "SUCCESS" "Prettier configuration found: $config"
        PRETTIER_FOUND=true
        break
    fi
done

if [ "$PRETTIER_FOUND" = false ]; then
    if grep -q "prettier" package.json 2>/dev/null; then
        print_status "SUCCESS" "Prettier configuration found in package.json"
    else
        print_status "WARNING" "Prettier configuration not found"
    fi
fi

# Check Husky setup
if dir_exists ".husky"; then
    print_status "SUCCESS" "Husky hooks directory exists"
    
    if file_exists ".husky/pre-commit"; then
        print_status "SUCCESS" "Pre-commit hook configured"
        
        # Check if hook is executable
        if [ -x ".husky/pre-commit" ]; then
            print_status "SUCCESS" "Pre-commit hook is executable"
        else
            print_status "WARNING" "Pre-commit hook exists but is not executable"
        fi
    else
        print_status "WARNING" "Pre-commit hook not found"
    fi
else
    print_status "WARNING" "Husky hooks not set up - run 'npx husky install'"
fi

echo

# Section 9: Documentation and Guides
print_status "HEADER" "Section 9: Documentation and Guides"

DOC_FILES=(
    "README.md:Project README"
    "docs/api-testing-guide.md:API Testing Guide"
    "docs/troubleshooting-guide.md:Troubleshooting Guide"
    "docs/development-setup-checklist.md:Setup Checklist"
)

for item in "${DOC_FILES[@]}"; do
    file="${item%%:*}"
    description="${item##*:}"
    
    if file_exists "$file"; then
        print_status "SUCCESS" "$description exists"
    else
        print_status "WARNING" "$description missing: $file"
    fi
done

echo

# Section 10: Security Checks
print_status "HEADER" "Section 10: Security Checks"

# Check for common security issues
if file_exists ".env" && grep -q "password.*password\|secret.*secret" .env 2>/dev/null; then
    print_status "WARNING" "Potential default/weak credentials in .env file"
fi

# Check gitignore for sensitive files
SENSITIVE_PATTERNS=(".env" "*.key" "*.pem" "node_modules")
for pattern in "${SENSITIVE_PATTERNS[@]}"; do
    if file_exists ".gitignore" && grep -q "$pattern" .gitignore; then
        print_status "SUCCESS" "Sensitive pattern '$pattern' properly excluded from git"
    else
        print_status "WARNING" "Sensitive pattern '$pattern' may not be excluded from git"
    fi
done

echo

# Section 11: Performance and Resource Checks
print_status "HEADER" "Section 11: Performance and Resource Checks"

# Check disk space for node_modules
if dir_exists "node_modules"; then
    NODE_MODULES_SIZE=$(du -sh node_modules 2>/dev/null | cut -f1)
    print_status "INFO" "node_modules size: ${NODE_MODULES_SIZE:-unknown}"
fi

# Check available disk space
if command_exists df; then
    DISK_USAGE=$(df -h . 2>/dev/null | tail -1 | awk '{print $5}' | sed 's/%//')
    if [ "$DISK_USAGE" -gt 90 ]; then
        print_status "WARNING" "Disk usage high: ${DISK_USAGE}%"
    else
        print_status "SUCCESS" "Disk space available: $((100 - DISK_USAGE))% free"
    fi
fi

echo

# Summary
print_status "HEADER" "Validation Summary"

if [ $CRITICAL_FAILURES -eq 0 ]; then
    print_status "SUCCESS" "Setup validation completed successfully!"
    print_status "INFO" "Environment is ready for development"
else
    print_status "FAILURE" "Setup validation found $CRITICAL_FAILURES critical issues"
    print_status "INFO" "Please address critical failures before proceeding"
fi

if [ $WARNINGS -gt 0 ]; then
    print_status "WARNING" "Found $WARNINGS warnings - consider addressing these"
fi

echo
print_status "INFO" "Next steps:"
if [ $CRITICAL_FAILURES -gt 0 ]; then
    print_status "INFO" "1. Address critical failures listed above"
    print_status "INFO" "2. Re-run this validation script"
    print_status "INFO" "3. Consult troubleshooting guide if needed"
else
    print_status "INFO" "1. Start database: pnpm run dev:docker:up"
    print_status "INFO" "2. Run migrations: pnpm run db:migrate"
    print_status "INFO" "3. Build application: pnpm run build"
    print_status "INFO" "4. Start development: pnpm run start:dev"
    print_status "INFO" "5. Test API: curl http://localhost:3000/health"
fi

echo
print_status "INFO" "For detailed troubleshooting: docs/troubleshooting-guide.md"
print_status "INFO" "For manual checklist: docs/development-setup-checklist.md"

exit $OVERALL_STATUS