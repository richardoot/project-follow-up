#!/bin/bash
# Build System Testing Script
# Comprehensive build process testing and performance validation

set -e  # Exit on first error

echo "🏗️  Testing Build System"
echo "========================"

# Store original working directory
ORIGINAL_DIR=$(pwd)

# Ensure we're in the backend directory
cd /Users/richard.boilley/Projects/project-follow-up/backend

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test results tracking
TESTS_PASSED=0
TESTS_FAILED=0
BUILD_START_TIME=0
BUILD_END_TIME=0

# Performance tracking
PERFORMANCE_DATA=()

log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

run_test() {
    local test_name="$1"
    local test_command="$2"
    local expected_result="$3"  # "pass" or "fail"
    
    echo -e "\n${YELLOW}Test: $test_name${NC}"
    echo "Command: $test_command"
    
    if eval "$test_command" >/dev/null 2>&1; then
        if [ "$expected_result" = "pass" ]; then
            log_success "PASSED (as expected)"
            ((TESTS_PASSED++))
        else
            log_error "FAILED (expected to fail but passed)"
            ((TESTS_FAILED++))
        fi
    else
        if [ "$expected_result" = "fail" ]; then
            log_success "PASSED (correctly failed as expected)"
            ((TESTS_PASSED++))
        else
            log_error "FAILED (expected to pass but failed)"
            ((TESTS_FAILED++))
        fi
    fi
}

measure_performance() {
    local operation="$1"
    local start_time=$(date +%s)
    
    echo "start_time:$start_time" > /tmp/perf_start
    return 0
}

end_performance_measurement() {
    local operation="$1"
    local target_time="$2"  # in seconds
    
    local start_time=$(grep "start_time:" /tmp/perf_start | cut -d: -f2)
    local end_time=$(date +%s)
    local duration=$((end_time - start_time))
    
    PERFORMANCE_DATA+=("$operation:${duration}s")
    
    if [ $duration -le $target_time ]; then
        log_success "$operation completed in ${duration}s (target: ${target_time}s)"
        ((TESTS_PASSED++))
    else
        log_warning "$operation took ${duration}s (exceeded target: ${target_time}s)"
        ((TESTS_FAILED++))
    fi
    
    rm -f /tmp/perf_start
}

# Test 1: Clean build environment
echo -e "\n${YELLOW}Test 1: Clean build environment${NC}"
if [ -d "dist" ]; then
    log_info "Removing existing dist directory..."
    rm -rf dist
fi

if pnpm run clean >/dev/null 2>&1; then
    log_success "Clean command executed successfully"
    ((TESTS_PASSED++))
else
    log_error "Clean command failed"
    ((TESTS_FAILED++))
fi

# Test 2: Dependency validation
echo -e "\n${YELLOW}Test 2: Dependency validation${NC}"
if [ ! -d "node_modules" ]; then
    log_info "Installing dependencies..."
    if pnpm install >/dev/null 2>&1; then
        log_success "Dependencies installed"
        ((TESTS_PASSED++))
    else
        log_error "Failed to install dependencies"
        ((TESTS_FAILED++))
    fi
else
    log_success "Dependencies already installed"
    ((TESTS_PASSED++))
fi

# Test 3: Prisma client generation
echo -e "\n${YELLOW}Test 3: Prisma client generation${NC}"
if pnpm run db:generate >/dev/null 2>&1; then
    log_success "Prisma client generated successfully"
    ((TESTS_PASSED++))
else
    log_error "Prisma client generation failed"
    ((TESTS_FAILED++))
fi

# Verify Prisma client exists
if [ -d "node_modules/.prisma/client" ]; then
    log_success "Prisma client directory exists"
    ((TESTS_PASSED++))
else
    log_error "Prisma client directory not found"
    ((TESTS_FAILED++))
fi

# Test 4: Standard build performance
echo -e "\n${YELLOW}Test 4: Standard build performance${NC}"
measure_performance "standard_build"

if pnpm run build >/dev/null 2>&1; then
    end_performance_measurement "Standard build" 120  # 2 minutes target
    log_success "Standard build completed"
    ((TESTS_PASSED++))
else
    log_error "Standard build failed"
    ((TESTS_FAILED++))
fi

# Test 5: Build output validation
echo -e "\n${YELLOW}Test 5: Build output validation${NC}"
if [ -f "dist/main.js" ]; then
    log_success "Build output (dist/main.js) exists"
    ((TESTS_PASSED++))
    
    # Check file size (should be reasonable)
    file_size=$(stat -f%z "dist/main.js" 2>/dev/null || stat -c%s "dist/main.js" 2>/dev/null || echo "0")
    if [ "$file_size" -gt 1000 ]; then
        log_success "Build output has reasonable size (${file_size} bytes)"
        ((TESTS_PASSED++))
    else
        log_error "Build output too small (${file_size} bytes)"
        ((TESTS_FAILED++))
    fi
else
    log_error "Build output (dist/main.js) missing"
    ((TESTS_FAILED++))
fi

# Test 6: Production build performance
echo -e "\n${YELLOW}Test 6: Production build performance${NC}"
# Clean first
pnpm run clean >/dev/null 2>&1

measure_performance "production_build"

if pnpm run build:prod >/dev/null 2>&1; then
    end_performance_measurement "Production build" 120  # 2 minutes target
    log_success "Production build completed"
    ((TESTS_PASSED++))
else
    log_error "Production build failed"
    ((TESTS_FAILED++))
fi

# Test 7: Runtime verification
echo -e "\n${YELLOW}Test 7: Runtime verification${NC}"
if node scripts/validate-build.js >/dev/null 2>&1; then
    log_success "Runtime verification passed"
    ((TESTS_PASSED++))
else
    log_error "Runtime verification failed"
    ((TESTS_FAILED++))
fi

# Test 8: Application startup test
echo -e "\n${YELLOW}Test 8: Application startup test${NC}"
# Start the application in background with a test port
export NODE_ENV=test
export PORT=3002
export DATABASE_URL="${DATABASE_URL:-postgresql://test:test@localhost:5432/testdb}"

timeout 15s node dist/main &
APP_PID=$!

# Wait a moment for startup
sleep 5

# Check if process is still running
if kill -0 $APP_PID 2>/dev/null; then
    log_success "Application started and running"
    ((TESTS_PASSED++))
    
    # Try to make a health check request
    if command -v curl >/dev/null 2>&1; then
        if curl -f http://localhost:3002/health >/dev/null 2>&1; then
            log_success "Health endpoint accessible"
            ((TESTS_PASSED++))
        else
            log_warning "Health endpoint not accessible (might be expected)"
        fi
    fi
    
    # Clean shutdown
    kill $APP_PID 2>/dev/null || true
    wait $APP_PID 2>/dev/null || true
else
    log_error "Application failed to start or exited early"
    ((TESTS_FAILED++))
fi

# Test 9: Build verification script
echo -e "\n${YELLOW}Test 9: Build verification script${NC}"
if [ -f "scripts/validate-build.js" ] && [ -x "scripts/validate-build.js" ]; then
    log_success "Build verification script exists and is executable"
    ((TESTS_PASSED++))
else
    log_error "Build verification script missing or not executable"
    ((TESTS_FAILED++))
fi

# Test 10: Clean build from scratch
echo -e "\n${YELLOW}Test 10: Clean build from scratch${NC}"
pnpm run clean >/dev/null 2>&1
rm -rf node_modules/.prisma 2>/dev/null || true

measure_performance "full_rebuild"

if pnpm run build >/dev/null 2>&1; then
    end_performance_measurement "Full rebuild" 150  # 2.5 minutes target
    log_success "Clean build from scratch completed"
    ((TESTS_PASSED++))
else
    log_error "Clean build from scratch failed"
    ((TESTS_FAILED++))
fi

# Performance Summary
echo -e "\n${YELLOW}========================================${NC}"
echo -e "${YELLOW}Performance Summary${NC}"
echo -e "${YELLOW}========================================${NC}"

for data in "${PERFORMANCE_DATA[@]}"; do
    operation=$(echo "$data" | cut -d: -f1)
    time=$(echo "$data" | cut -d: -f2)
    echo -e "${BLUE}$operation${NC}: $time"
done

# Test Summary
echo -e "\n${YELLOW}========================================${NC}"
echo -e "${YELLOW}Test Summary${NC}"
echo -e "${YELLOW}========================================${NC}"
echo -e "Tests Passed: ${GREEN}$TESTS_PASSED${NC}"
echo -e "Tests Failed: ${RED}$TESTS_FAILED${NC}"

# Build system health check
echo -e "\n${YELLOW}Build System Health Check${NC}"
echo -e "${YELLOW}========================================${NC}"

# Check if all critical scripts exist
CRITICAL_SCRIPTS=(
    "scripts/validate-build.js"
    "scripts/test-hooks.sh"
    "scripts/test-build.sh"
)

for script in "${CRITICAL_SCRIPTS[@]}"; do
    if [ -f "$script" ]; then
        log_success "$script exists"
    else
        log_error "$script missing"
    fi
done

# Check package.json scripts
CRITICAL_NPM_SCRIPTS=("build" "build:prod" "build:verify" "clean" "db:generate")

for script in "${CRITICAL_NPM_SCRIPTS[@]}"; do
    if pnpm run --silent "$script" --help >/dev/null 2>&1; then
        log_success "npm script '$script' is available"
    else
        log_error "npm script '$script' not available"
    fi
done

# Final result
if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "\n${GREEN}🎉 All build system tests passed! Build system is working correctly.${NC}"
    exit 0
else
    echo -e "\n${RED}❌ Some tests failed. Please review the issues above.${NC}"
    echo -e "${YELLOW}💡 Common fixes:${NC}"
    echo -e "  - Run 'pnpm install' to ensure all dependencies are installed"
    echo -e "  - Run 'pnpm run db:generate' to generate Prisma client"
    echo -e "  - Check that PostgreSQL is running if database tests fail"
    echo -e "  - Ensure sufficient disk space for build output"
    exit 1
fi

# Return to original directory
cd "$ORIGINAL_DIR"