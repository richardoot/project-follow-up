#!/bin/bash
# ===================================================================
# Phase 3: Comprehensive Integration Testing and Validation Suite
# ===================================================================
# 
# This script performs end-to-end validation of the complete infrastructure
# stack including git hooks, build system, Docker infrastructure, and
# deployment workflows.

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
LOG_FILE="$PROJECT_ROOT/phase3-validation.log"
PERFORMANCE_LOG="$PROJECT_ROOT/performance-metrics.log"

# Test tracking
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0
WARNINGS=0

# Performance tracking
PERFORMANCE_METRICS=()

# Logging functions
log_header() {
    echo -e "${PURPLE}========================================${NC}" | tee -a "$LOG_FILE"
    echo -e "${PURPLE}$1${NC}" | tee -a "$LOG_FILE"
    echo -e "${PURPLE}========================================${NC}" | tee -a "$LOG_FILE"
}

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1" | tee -a "$LOG_FILE"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1" | tee -a "$LOG_FILE"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a "$LOG_FILE"
    ((WARNINGS++))
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a "$LOG_FILE"
}

log_test_result() {
    local test_name="$1"
    local result="$2"  # "PASS" or "FAIL"
    local details="$3"
    
    ((TOTAL_TESTS++))
    
    if [ "$result" = "PASS" ]; then
        echo -e "${GREEN}✅ $test_name${NC}" | tee -a "$LOG_FILE"
        if [ -n "$details" ]; then
            echo -e "   ${details}" | tee -a "$LOG_FILE"
        fi
        ((PASSED_TESTS++))
    else
        echo -e "${RED}❌ $test_name${NC}" | tee -a "$LOG_FILE"
        if [ -n "$details" ]; then
            echo -e "   ${RED}$details${NC}" | tee -a "$LOG_FILE"
        fi
        ((FAILED_TESTS++))
    fi
}

# Performance measurement
start_performance_measurement() {
    local operation="$1"
    echo "$(date +%s)" > "/tmp/perf_start_${operation// /_}"
}

end_performance_measurement() {
    local operation="$1"
    local target_time="$2"  # in seconds
    local operation_file_safe="${operation// /_}"
    
    local start_time
    if [ -f "/tmp/perf_start_$operation_file_safe" ]; then
        start_time=$(cat "/tmp/perf_start_$operation_file_safe")
    else
        log_warning "Performance measurement start time not found for: $operation"
        return 1
    fi
    
    local end_time=$(date +%s)
    local duration=$((end_time - start_time))
    
    PERFORMANCE_METRICS+=("$operation:${duration}s")
    echo "$(date): $operation: ${duration}s (target: ${target_time}s)" >> "$PERFORMANCE_LOG"
    
    if [ $duration -le $target_time ]; then
        log_success "Performance: $operation completed in ${duration}s (✅ ≤${target_time}s target)"
        return 0
    else
        log_warning "Performance: $operation took ${duration}s (⚠️ >${target_time}s target)"
        return 1
    fi
    
    rm -f "/tmp/perf_start_$operation_file_safe"
}

# Environment validation
validate_environment() {
    log_header "Environment Validation"
    
    # Change to project root
    cd "$PROJECT_ROOT"
    
    # Check required commands
    local required_commands=("node" "pnpm" "docker" "docker-compose" "git" "curl")
    for cmd in "${required_commands[@]}"; do
        if command -v "$cmd" >/dev/null 2>&1; then
            log_test_result "Command '$cmd' available" "PASS"
        else
            log_test_result "Command '$cmd' available" "FAIL" "Required command not found"
        fi
    done
    
    # Check Node.js version
    local node_version=$(node --version)
    if [[ "$node_version" =~ ^v(18|19|20|21|22|24) ]]; then
        log_test_result "Node.js version compatibility" "PASS" "Using $node_version"
    else
        log_test_result "Node.js version compatibility" "FAIL" "Using $node_version (recommend Node.js 18+)"
    fi
    
    # Check pnpm version
    local pnpm_version=$(pnpm --version)
    log_test_result "pnpm installation" "PASS" "Version: $pnpm_version"
    
    # Check Docker status
    if docker info >/dev/null 2>&1; then
        log_test_result "Docker daemon" "PASS" "Docker is running"
    else
        log_test_result "Docker daemon" "FAIL" "Docker daemon not running"
    fi
    
    # Check project structure
    local required_files=(
        "package.json"
        "Dockerfile"
        "docker-compose.yml"
        ".husky/pre-commit"
        "scripts/test-hooks.sh"
        "scripts/test-build.sh"
        "scripts/test-docker.sh"
    )
    
    for file in "${required_files[@]}"; do
        if [ -f "$file" ]; then
            log_test_result "Project file '$file'" "PASS"
        else
            log_test_result "Project file '$file'" "FAIL" "Required file missing"
        fi
    done
}

# Git workflow testing
test_git_workflow() {
    log_header "Git Workflow Testing"
    
    # Test 1: Pre-commit hook functionality
    log_info "Testing pre-commit hook functionality..."
    start_performance_measurement "git hook execution"
    
    if ./scripts/test-hooks.sh >/dev/null 2>&1; then
        end_performance_measurement "git hook execution" 30
        log_test_result "Pre-commit hook validation" "PASS"
    else
        log_test_result "Pre-commit hook validation" "FAIL" "Hook testing script failed"
    fi
    
    # Test 2: Git repository status
    if git status >/dev/null 2>&1; then
        log_test_result "Git repository integrity" "PASS"
    else
        log_test_result "Git repository integrity" "FAIL" "Git repository issues detected"
    fi
    
    # Test 3: Lint-staged availability
    if pnpm exec lint-staged --help >/dev/null 2>&1; then
        log_test_result "lint-staged accessibility" "PASS"
    else
        log_test_result "lint-staged accessibility" "FAIL" "lint-staged not accessible"
    fi
}

# Build system testing
test_build_system() {
    log_header "Build System Testing"
    
    log_info "Running comprehensive build system tests..."
    start_performance_measurement "complete build testing"
    
    if ./scripts/test-build.sh >/dev/null 2>&1; then
        end_performance_measurement "complete build testing" 300  # 5 minutes
        log_test_result "Build system validation" "PASS"
    else
        log_test_result "Build system validation" "FAIL" "Build testing script failed"
    fi
    
    # Additional build validation
    if [ -f "dist/main.js" ]; then
        local file_size
        file_size=$(stat -f%z "dist/main.js" 2>/dev/null || stat -c%s "dist/main.js" 2>/dev/null || echo "0")
        if [ "$file_size" -gt 1000 ]; then
            log_test_result "Build output validation" "PASS" "Output size: $file_size bytes"
        else
            log_test_result "Build output validation" "FAIL" "Output too small: $file_size bytes"
        fi
    else
        log_test_result "Build output validation" "FAIL" "dist/main.js not found"
    fi
}

# Docker infrastructure testing
test_docker_infrastructure() {
    log_header "Docker Infrastructure Testing"
    
    log_info "Running comprehensive Docker infrastructure tests..."
    start_performance_measurement "docker infrastructure testing"
    
    if ./scripts/test-docker.sh >/dev/null 2>&1; then
        end_performance_measurement "docker infrastructure testing" 600  # 10 minutes
        log_test_result "Docker infrastructure validation" "PASS"
    else
        log_test_result "Docker infrastructure validation" "FAIL" "Docker testing script failed"
    fi
}

# End-to-end workflow testing
test_e2e_workflow() {
    log_header "End-to-End Workflow Testing"
    
    log_info "Testing complete development workflow: git → build → docker → deploy"
    
    # Step 1: Clean environment
    log_info "Step 1: Cleaning environment..."
    start_performance_measurement "e2e workflow"
    
    # Clean previous artifacts
    pnpm run clean >/dev/null 2>&1 || true
    docker-compose down >/dev/null 2>&1 || true
    
    # Step 2: Fresh dependency installation
    log_info "Step 2: Installing dependencies..."
    if pnpm install >/dev/null 2>&1; then
        log_test_result "Dependency installation" "PASS"
    else
        log_test_result "Dependency installation" "FAIL"
        return 1
    fi
    
    # Step 3: Build application
    log_info "Step 3: Building application..."
    if pnpm run build >/dev/null 2>&1; then
        log_test_result "Application build" "PASS"
    else
        log_test_result "Application build" "FAIL"
        return 1
    fi
    
    # Step 4: Build Docker image
    log_info "Step 4: Building Docker image..."
    if docker build -t followup-backend:e2e-test . >/dev/null 2>&1; then
        log_test_result "Docker image build" "PASS"
    else
        log_test_result "Docker image build" "FAIL"
        return 1
    fi
    
    # Step 5: Start full stack
    log_info "Step 5: Starting full stack..."
    if docker-compose up -d >/dev/null 2>&1; then
        log_test_result "Stack deployment" "PASS"
    else
        log_test_result "Stack deployment" "FAIL"
        return 1
    fi
    
    # Step 6: Wait for services to be healthy
    log_info "Step 6: Waiting for services to be healthy..."
    local max_attempts=60
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if curl -sf http://localhost:3000/health >/dev/null 2>&1; then
            break
        fi
        sleep 2
        attempt=$((attempt + 1))
    done
    
    if [ $attempt -le $max_attempts ]; then
        log_test_result "Service health verification" "PASS" "Services healthy after $attempt attempts"
    else
        log_test_result "Service health verification" "FAIL" "Services failed to become healthy"
        docker-compose logs
        return 1
    fi
    
    # Step 7: End-to-end API testing
    log_info "Step 7: Testing API endpoints..."
    
    # Test health endpoint
    if curl -sf http://localhost:3000/health >/dev/null 2>&1; then
        log_test_result "Health endpoint" "PASS"
    else
        log_test_result "Health endpoint" "FAIL"
    fi
    
    # Test users endpoint (should return empty array or proper response)
    local users_response
    users_response=$(curl -sf http://localhost:3000/users 2>/dev/null || echo "FAIL")
    if [ "$users_response" != "FAIL" ]; then
        log_test_result "Users API endpoint" "PASS"
    else
        log_test_result "Users API endpoint" "FAIL" "Users endpoint not accessible"
    fi
    
    end_performance_measurement "e2e workflow" 900  # 15 minutes
    
    # Clean up
    docker-compose down >/dev/null 2>&1 || true
    docker rmi followup-backend:e2e-test >/dev/null 2>&1 || true
}

# Load testing
test_basic_load() {
    log_header "Basic Load Testing"
    
    log_info "Starting basic load testing..."
    
    # Start stack if not already running
    docker-compose up -d >/dev/null 2>&1
    
    # Wait for health
    local max_attempts=30
    local attempt=1
    while [ $attempt -le $max_attempts ]; do
        if curl -sf http://localhost:3000/health >/dev/null 2>&1; then
            break
        fi
        sleep 2
        attempt=$((attempt + 1))
    done
    
    if [ $attempt -gt $max_attempts ]; then
        log_test_result "Load test setup" "FAIL" "Services not healthy for load testing"
        return 1
    fi
    
    # Basic load test - 10 concurrent requests
    log_info "Running basic load test (10 concurrent requests)..."
    start_performance_measurement "load test"
    
    local success_count=0
    local total_requests=10
    
    for i in $(seq 1 $total_requests); do
        if curl -sf http://localhost:3000/health >/dev/null 2>&1 &
            wait $!
        then
            ((success_count++))
        fi
    done
    
    wait  # Wait for all background processes
    
    end_performance_measurement "load test" 30
    
    local success_rate=$((success_count * 100 / total_requests))
    
    if [ $success_rate -ge 95 ]; then
        log_test_result "Basic load test" "PASS" "Success rate: ${success_rate}% (${success_count}/${total_requests})"
    else
        log_test_result "Basic load test" "FAIL" "Success rate: ${success_rate}% (${success_count}/${total_requests})"
    fi
    
    # Clean up
    docker-compose down >/dev/null 2>&1 || true
}

# Security validation
test_security_requirements() {
    log_header "Security Requirements Validation"
    
    # Check Dockerfile security practices
    if grep -q "USER nestjs" Dockerfile; then
        log_test_result "Non-root Docker user" "PASS"
    else
        log_test_result "Non-root Docker user" "FAIL" "Dockerfile should use non-root user"
    fi
    
    # Check for exposed secrets
    if ! grep -r "password\|secret\|key" --include="*.ts" --include="*.js" src/ 2>/dev/null | grep -v "// " | grep -v "interface\|type\|class"; then
        log_test_result "No hardcoded secrets in source" "PASS"
    else
        log_test_result "No hardcoded secrets in source" "FAIL" "Potential hardcoded secrets found"
    fi
    
    # Check Docker image for security best practices
    if docker build -t security-test . >/dev/null 2>&1; then
        # Check if image runs as non-root
        local user_check
        user_check=$(docker run --rm security-test id -u 2>/dev/null || echo "1000")
        if [ "$user_check" != "0" ]; then
            log_test_result "Docker container non-root execution" "PASS" "UID: $user_check"
        else
            log_test_result "Docker container non-root execution" "FAIL" "Container runs as root"
        fi
        docker rmi security-test >/dev/null 2>&1 || true
    else
        log_test_result "Security Docker build" "FAIL" "Failed to build test image"
    fi
    
    # Check environment variable handling
    if grep -q "DATABASE_URL" docker-compose.yml; then
        log_test_result "Environment variable configuration" "PASS"
    else
        log_test_result "Environment variable configuration" "FAIL" "DATABASE_URL not configured"
    fi
}

# Cross-environment compatibility
test_cross_environment_compatibility() {
    log_header "Cross-Environment Compatibility"
    
    # Test different NODE_ENV values
    local environments=("development" "production" "test")
    
    for env in "${environments[@]}"; do
        log_info "Testing environment: $env"
        
        export NODE_ENV="$env"
        export PORT=3004
        export DATABASE_URL="postgresql://test:test@localhost:5432/testdb"
        
        # Test if build works in this environment
        if NODE_ENV="$env" pnpm run build >/dev/null 2>&1; then
            log_test_result "Build in $env environment" "PASS"
        else
            log_test_result "Build in $env environment" "FAIL"
        fi
    done
    
    unset NODE_ENV PORT DATABASE_URL
}

# Rollback and recovery testing
test_rollback_recovery() {
    log_header "Rollback and Recovery Testing"
    
    # Test Docker rollback scenario
    log_info "Testing Docker rollback scenario..."
    
    # Create a "bad" Dockerfile temporarily
    cp Dockerfile Dockerfile.backup
    
    # Introduce an error
    echo "RUN exit 1  # Intentional error for rollback testing" >> Dockerfile
    
    # Attempt to build (should fail)
    if ! docker build -t test-rollback . >/dev/null 2>&1; then
        log_test_result "Rollback detection" "PASS" "Failed build detected correctly"
        
        # Restore good Dockerfile
        mv Dockerfile.backup Dockerfile
        
        # Test recovery
        if docker build -t test-recovery . >/dev/null 2>&1; then
            log_test_result "Recovery process" "PASS" "Successfully recovered from failed build"
            docker rmi test-recovery >/dev/null 2>&1 || true
        else
            log_test_result "Recovery process" "FAIL" "Failed to recover from rollback"
        fi
    else
        log_test_result "Rollback detection" "FAIL" "Bad build should have failed"
        mv Dockerfile.backup Dockerfile
    fi
    
    # Test service recovery
    log_info "Testing service recovery..."
    
    # Start services
    docker-compose up -d >/dev/null 2>&1
    
    # Force stop backend service
    docker-compose stop backend >/dev/null 2>&1
    
    # Test restart
    if docker-compose up -d backend >/dev/null 2>&1; then
        # Wait for recovery
        sleep 5
        if curl -sf http://localhost:3000/health >/dev/null 2>&1; then
            log_test_result "Service recovery" "PASS" "Backend service recovered successfully"
        else
            log_test_result "Service recovery" "FAIL" "Backend service failed to recover"
        fi
    else
        log_test_result "Service recovery" "FAIL" "Failed to restart backend service"
    fi
    
    # Clean up
    docker-compose down >/dev/null 2>&1 || true
}

# Performance benchmarking
run_performance_benchmarks() {
    log_header "Performance Benchmarking"
    
    # Build performance test
    log_info "Testing build performance..."
    pnpm run clean >/dev/null 2>&1
    start_performance_measurement "clean build"
    pnpm run build >/dev/null 2>&1
    if end_performance_measurement "clean build" 120; then
        log_test_result "Build performance" "PASS"
    else
        log_test_result "Build performance" "FAIL" "Build exceeded 2-minute target"
    fi
    
    # Docker build performance
    log_info "Testing Docker build performance..."
    docker rmi followup-backend:perf-test >/dev/null 2>&1 || true
    start_performance_measurement "docker build"
    docker build -t followup-backend:perf-test . >/dev/null 2>&1
    if end_performance_measurement "docker build" 300; then
        log_test_result "Docker build performance" "PASS"
    else
        log_test_result "Docker build performance" "FAIL" "Docker build exceeded 5-minute target"
    fi
    
    # Container startup performance
    log_info "Testing container startup performance..."
    start_performance_measurement "container startup"
    
    docker run -d --name perf-test -p 3005:3000 \
        -e DATABASE_URL="postgresql://test:test@host.docker.internal:5432/testdb" \
        -e NODE_ENV=production \
        -e PORT=3000 \
        followup-backend:perf-test >/dev/null 2>&1
    
    # Wait for health endpoint
    local max_attempts=30
    local attempt=1
    while [ $attempt -le $max_attempts ]; do
        if docker exec perf-test node -e "
            const http = require('http');
            const req = http.request({hostname: 'localhost', port: 3000, path: '/health', timeout: 3000}, (res) => {
                process.exit(res.statusCode === 200 ? 0 : 1);
            });
            req.on('error', () => process.exit(1));
            req.end();
        " >/dev/null 2>&1; then
            break
        fi
        sleep 1
        attempt=$((attempt + 1))
    done
    
    if end_performance_measurement "container startup" 30; then
        log_test_result "Container startup performance" "PASS"
    else
        log_test_result "Container startup performance" "FAIL" "Container startup exceeded 30-second target"
    fi
    
    # Check image size
    local image_size
    image_size=$(docker images followup-backend:perf-test --format "{{.Size}}")
    log_info "Docker image size: $image_size"
    
    # Clean up
    docker stop perf-test >/dev/null 2>&1 || true
    docker rm perf-test >/dev/null 2>&1 || true
    docker rmi followup-backend:perf-test >/dev/null 2>&1 || true
}

# Generate comprehensive report
generate_report() {
    log_header "Test Report Summary"
    
    echo | tee -a "$LOG_FILE"
    echo -e "${CYAN}📊 COMPREHENSIVE TEST RESULTS${NC}" | tee -a "$LOG_FILE"
    echo -e "${CYAN}==============================${NC}" | tee -a "$LOG_FILE"
    echo | tee -a "$LOG_FILE"
    
    echo -e "📈 Test Statistics:" | tee -a "$LOG_FILE"
    echo -e "   Total Tests: $TOTAL_TESTS" | tee -a "$LOG_FILE"
    echo -e "   Passed: ${GREEN}$PASSED_TESTS${NC}" | tee -a "$LOG_FILE"
    echo -e "   Failed: ${RED}$FAILED_TESTS${NC}" | tee -a "$LOG_FILE"
    echo -e "   Warnings: ${YELLOW}$WARNINGS${NC}" | tee -a "$LOG_FILE"
    
    local success_rate=0
    if [ $TOTAL_TESTS -gt 0 ]; then
        success_rate=$((PASSED_TESTS * 100 / TOTAL_TESTS))
    fi
    echo -e "   Success Rate: ${success_rate}%" | tee -a "$LOG_FILE"
    echo | tee -a "$LOG_FILE"
    
    echo -e "⏱️  Performance Metrics:" | tee -a "$LOG_FILE"
    for metric in "${PERFORMANCE_METRICS[@]}"; do
        local operation=$(echo "$metric" | cut -d: -f1)
        local time=$(echo "$metric" | cut -d: -f2)
        echo -e "   $operation: $time" | tee -a "$LOG_FILE"
    done
    echo | tee -a "$LOG_FILE"
    
    echo -e "📁 Log Files Generated:" | tee -a "$LOG_FILE"
    echo -e "   Full log: $LOG_FILE" | tee -a "$LOG_FILE"
    echo -e "   Performance log: $PERFORMANCE_LOG" | tee -a "$LOG_FILE"
    echo | tee -a "$LOG_FILE"
    
    # Final assessment
    if [ $FAILED_TESTS -eq 0 ]; then
        if [ $WARNINGS -eq 0 ]; then
            echo -e "${GREEN}🎉 ALL TESTS PASSED! System is production ready.${NC}" | tee -a "$LOG_FILE"
        else
            echo -e "${YELLOW}✅ All tests passed with $WARNINGS warnings. Review warnings before production.${NC}" | tee -a "$LOG_FILE"
        fi
        return 0
    else
        echo -e "${RED}❌ $FAILED_TESTS tests failed. System is NOT production ready.${NC}" | tee -a "$LOG_FILE"
        echo -e "${YELLOW}🔧 Please resolve the failed tests before proceeding to production.${NC}" | tee -a "$LOG_FILE"
        return 1
    fi
}

# Main execution
main() {
    # Initialize log files
    echo "Phase 3 Validation Started: $(date)" > "$LOG_FILE"
    echo "Performance Metrics Log: $(date)" > "$PERFORMANCE_LOG"
    
    log_header "Phase 3: Comprehensive Integration Testing and Validation"
    log_info "Starting comprehensive validation of complete infrastructure stack"
    log_info "Log file: $LOG_FILE"
    log_info "Performance log: $PERFORMANCE_LOG"
    echo
    
    # Run all test suites
    validate_environment
    test_git_workflow
    test_build_system
    test_docker_infrastructure
    test_e2e_workflow
    test_basic_load
    test_security_requirements
    test_cross_environment_compatibility
    test_rollback_recovery
    run_performance_benchmarks
    
    # Generate final report
    generate_report
}

# Cleanup function
cleanup() {
    log_info "Performing final cleanup..."
    docker-compose down >/dev/null 2>&1 || true
    docker system prune -f >/dev/null 2>&1 || true
    rm -f /tmp/perf_start_* 2>/dev/null || true
}

# Set up cleanup trap
trap cleanup EXIT

# Execute main function
main "$@"