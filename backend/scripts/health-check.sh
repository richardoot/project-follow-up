#!/bin/bash

# Health Check Script
# Verifies that all services are running correctly

API_URL=${1:-"http://localhost:3000"}
MAX_ATTEMPTS=30
WAIT_TIME=2

echo "🏥 Health Check for Backend API"
echo "Target URL: $API_URL"
echo ""

# Function to check if service is responding
check_health() {
    local url="$1/api/health"
    local attempt=1
    
    while [ $attempt -le $MAX_ATTEMPTS ]; do
        echo "Attempt $attempt/$MAX_ATTEMPTS: Checking $url"
        
        if curl -f -s "$url" > /dev/null 2>&1; then
            echo "✅ Health check passed!"
            
            # Get detailed health response
            response=$(curl -s "$url")
            echo "Response: $response"
            return 0
        fi
        
        echo "❌ Health check failed, retrying in ${WAIT_TIME}s..."
        sleep $WAIT_TIME
        ((attempt++))
    done
    
    echo "❌ Health check failed after $MAX_ATTEMPTS attempts"
    return 1
}

# Check API health
if check_health "$API_URL"; then
    echo ""
    echo "🎉 All services are healthy!"
    echo ""
    echo "📊 Service URLs:"
    echo "  - API: $API_URL/api"
    echo "  - Health: $API_URL/api/health"
    echo "  - Docs: $API_URL/api/docs"
    exit 0
else
    echo ""
    echo "💡 Troubleshooting:"
    echo "  1. Check if the API server is running"
    echo "  2. Verify database connection"
    echo "  3. Check Docker services: docker compose ps"
    echo "  4. View logs: docker compose logs"
    exit 1
fi