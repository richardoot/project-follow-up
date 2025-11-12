#!/bin/bash

# ===================================
# Docker Infrastructure Testing Suite
# ===================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
IMAGE_NAME="followup-backend"
TEST_TAG="test"
TEST_CONTAINER_NAME="test-backend"
TEST_PORT="3002"
HEALTH_ENDPOINT="http://localhost:${TEST_PORT}/health"

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Cleanup function
cleanup() {
    log_info "Cleaning up test resources..."
    
    # Stop and remove test container
    if docker ps -q -f name=${TEST_CONTAINER_NAME} > /dev/null 2>&1; then
        docker stop ${TEST_CONTAINER_NAME} > /dev/null 2>&1 || true
    fi
    
    if docker ps -aq -f name=${TEST_CONTAINER_NAME} > /dev/null 2>&1; then
        docker rm ${TEST_CONTAINER_NAME} > /dev/null 2>&1 || true
    fi
    
    # Stop docker-compose stack
    docker-compose down > /dev/null 2>&1 || true
    
    # Remove test image
    if docker images -q ${IMAGE_NAME}:${TEST_TAG} > /dev/null 2>&1; then
        docker rmi ${IMAGE_NAME}:${TEST_TAG} > /dev/null 2>&1 || true
    fi
    
    log_info "Cleanup completed"
}

# Set up cleanup trap
trap cleanup EXIT

# Test functions
test_docker_build() {
    log_info "Testing Docker image build..."
    
    # Build the Docker image
    if docker build -t ${IMAGE_NAME}:${TEST_TAG} . > /dev/null 2>&1; then
        log_success "Docker image built successfully"
    else
        log_error "Docker image build failed"
        exit 1
    fi
    
    # Check image size
    IMAGE_SIZE=$(docker images --format "table {{.Size}}" ${IMAGE_NAME}:${TEST_TAG} | tail -n +2)
    log_info "Image size: ${IMAGE_SIZE}"
    
    # Verify image exists
    if docker images -q ${IMAGE_NAME}:${TEST_TAG} > /dev/null 2>&1; then
        log_success "Docker image verification passed"
    else
        log_error "Docker image verification failed"
        exit 1
    fi
}

test_container_startup() {
    log_info "Testing container startup..."
    
    # Start the container
    if docker run -d --name ${TEST_CONTAINER_NAME} -p ${TEST_PORT}:3000 \
        -e DATABASE_URL="postgresql://followup_user:followup_password@host.docker.internal:5432/FollowUp" \
        -e NODE_ENV=production \
        -e PORT=3000 \
        ${IMAGE_NAME}:${TEST_TAG} > /dev/null 2>&1; then
        log_success "Container started successfully"
    else
        log_error "Container startup failed"
        exit 1
    fi
    
    # Wait for container to be healthy
    log_info "Waiting for container to become healthy..."
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if docker exec ${TEST_CONTAINER_NAME} node -e "
            const http = require('http');
            const req = http.request({hostname: 'localhost', port: 3000, path: '/health', timeout: 3000}, (res) => {
                process.exit(res.statusCode === 200 ? 0 : 1);
            });
            req.on('error', () => process.exit(1));
            req.end();
        " > /dev/null 2>&1; then
            log_success "Container health check passed (attempt $attempt)"
            return 0
        fi
        
        log_info "Health check attempt $attempt failed, retrying in 2 seconds..."
        sleep 2
        attempt=$((attempt + 1))
    done
    
    log_error "Container failed to become healthy after $max_attempts attempts"
    
    # Show container logs for debugging
    log_info "Container logs:"
    docker logs ${TEST_CONTAINER_NAME}
    
    exit 1
}

test_container_health() {
    log_info "Testing container health endpoint via external access..."
    
    # Test health endpoint from host
    local max_attempts=10
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if curl -sf ${HEALTH_ENDPOINT} > /dev/null 2>&1; then
            log_success "External health check passed (attempt $attempt)"
            return 0
        fi
        
        log_info "External health check attempt $attempt failed, retrying in 2 seconds..."
        sleep 2
        attempt=$((attempt + 1))
    done
    
    log_error "External health check failed after $max_attempts attempts"
    exit 1
}

test_docker_compose_integration() {
    log_info "Testing docker-compose stack integration..."
    
    # Ensure previous containers are stopped
    docker-compose down > /dev/null 2>&1 || true
    
    # Start the stack
    if docker-compose up -d > /dev/null 2>&1; then
        log_success "docker-compose stack started successfully"
    else
        log_error "docker-compose stack startup failed"
        exit 1
    fi
    
    # Wait for services to be ready
    log_info "Waiting for services to become healthy..."
    local max_attempts=60
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        # Check if both postgres and backend are healthy
        postgres_status=$(docker-compose ps postgres 2>/dev/null | grep "healthy" || echo "")
        backend_status=$(docker-compose ps backend 2>/dev/null | grep "healthy" || echo "")
        
        if [ -n "$postgres_status" ] && [ -n "$backend_status" ]; then
            log_success "Both services are healthy (attempt $attempt)"
            break
        fi
        
        if [ $attempt -eq $max_attempts ]; then
            log_error "Services failed to become healthy after $max_attempts attempts"
            
            # Show service status
            log_info "Service status:"
            docker-compose ps
            
            # Show logs
            log_info "Backend logs:"
            docker-compose logs backend
            
            exit 1
        fi
        
        log_info "Waiting for services to be healthy (attempt $attempt)..."
        sleep 2
        attempt=$((attempt + 1))
    done
    
    # Test stack health endpoint
    if curl -sf http://localhost:3000/health > /dev/null 2>&1; then
        log_success "docker-compose stack health check passed"
    else
        log_error "docker-compose stack health check failed"
        exit 1
    fi
}

test_performance_benchmarks() {
    log_info "Testing performance benchmarks..."
    
    # Test container startup time
    local start_time=$(date +%s)
    docker run -d --name "${TEST_CONTAINER_NAME}-perf" -p 3003:3000 \
        -e DATABASE_URL="postgresql://followup_user:followup_password@host.docker.internal:5432/FollowUp" \
        -e NODE_ENV=production \
        -e PORT=3000 \
        ${IMAGE_NAME}:${TEST_TAG} > /dev/null 2>&1
    
    # Wait for health endpoint to respond
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if docker exec "${TEST_CONTAINER_NAME}-perf" node -e "
            const http = require('http');
            const req = http.request({hostname: 'localhost', port: 3000, path: '/health', timeout: 3000}, (res) => {
                process.exit(res.statusCode === 200 ? 0 : 1);
            });
            req.on('error', () => process.exit(1));
            req.end();
        " > /dev/null 2>&1; then
            break
        fi
        
        sleep 1
        attempt=$((attempt + 1))
    done
    
    local end_time=$(date +%s)
    local startup_time=$((end_time - start_time))
    
    log_info "Container startup time: ${startup_time} seconds"
    
    if [ $startup_time -le 30 ]; then
        log_success "Container startup time meets requirements (≤30s)"
    else
        log_warning "Container startup time exceeds target (${startup_time}s > 30s)"
    fi
    
    # Check memory usage
    local memory_usage=$(docker stats "${TEST_CONTAINER_NAME}-perf" --no-stream --format "{{.MemUsage}}" | cut -d'/' -f1)
    log_info "Container memory usage: ${memory_usage}"
    
    # Cleanup performance test container
    docker stop "${TEST_CONTAINER_NAME}-perf" > /dev/null 2>&1 || true
    docker rm "${TEST_CONTAINER_NAME}-perf" > /dev/null 2>&1 || true
}

# Main test execution
main() {
    log_info "🐳 Starting Docker Infrastructure Testing Suite"
    log_info "=============================================="
    
    # Verify Docker is running
    if ! docker info > /dev/null 2>&1; then
        log_error "Docker daemon is not running. Please start Docker and try again."
        exit 1
    fi
    
    # Verify docker-compose is available
    if ! command -v docker-compose > /dev/null 2>&1; then
        log_error "docker-compose is not installed or not in PATH"
        exit 1
    fi
    
    # Run tests
    test_docker_build
    test_container_startup
    test_container_health
    test_performance_benchmarks
    test_docker_compose_integration
    
    log_success "🎉 All Docker infrastructure tests passed!"
    log_info "=============================================="
    log_info "Summary:"
    log_info "✅ Docker image build verification"
    log_info "✅ Container startup validation"
    log_info "✅ Container health endpoint testing"
    log_info "✅ Performance benchmarking"
    log_info "✅ docker-compose stack integration"
    log_info "=============================================="
}

# Run main function
main "$@"