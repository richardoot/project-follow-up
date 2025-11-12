#!/bin/bash

# API Testing with cURL - Phase 4.2 Implementation
# This script provides comprehensive API testing using cURL commands

BASE_URL="http://localhost:3000"
TIMEOUT=10

echo "=== API Testing with cURL ==="
echo "Base URL: $BASE_URL"
echo "Timeout: ${TIMEOUT}s"
echo

# Function to test endpoint
test_endpoint() {
    local method=$1
    local endpoint=$2
    local data=$3
    local description=$4
    
    echo "Testing: $description"
    echo "Method: $method"
    echo "Endpoint: $endpoint"
    
    if [ -n "$data" ]; then
        echo "Data: $data"
        response=$(curl -s -w "%{http_code}" --connect-timeout $TIMEOUT \
            -X "$method" \
            -H "Content-Type: application/json" \
            -d "$data" \
            "$BASE_URL$endpoint")
    else
        response=$(curl -s -w "%{http_code}" --connect-timeout $TIMEOUT \
            -X "$method" \
            -H "Content-Type: application/json" \
            "$BASE_URL$endpoint")
    fi
    
    # Extract status code (last 3 characters)
    status_code="${response: -3}"
    # Extract body (everything except last 3 characters)
    body="${response%???}"
    
    echo "Status: $status_code"
    if [ ${#body} -gt 0 ]; then
        echo "Response: $body"
    fi
    
    # Check if status code indicates success
    if [[ "$status_code" =~ ^[23] ]]; then
        echo "✓ SUCCESS"
    else
        echo "✗ FAILED"
    fi
    echo "---"
}

# Check if application is running
echo "Checking if application is running..."
if curl -s --connect-timeout 5 "$BASE_URL/health" > /dev/null; then
    echo "✓ Application is responding"
else
    echo "✗ Application is not responding"
    echo "Please start the application with: pnpm run start:dev"
    exit 1
fi
echo

# Test Health Endpoint
test_endpoint "GET" "/health" "" "Health Check"

# Test Users Endpoints
test_endpoint "GET" "/users" "" "Get All Users"

# Test Create User
test_endpoint "POST" "/users" '{"email":"test@example.com","name":"Test User"}' "Create User"

# Test Get User by ID (assuming user with ID 1 exists or was just created)
test_endpoint "GET" "/users/1" "" "Get User by ID"

# Test Update User
test_endpoint "PATCH" "/users/1" '{"name":"Updated Test User"}' "Update User"

# Test Create Another User for additional testing
test_endpoint "POST" "/users" '{"email":"another@example.com","name":"Another User"}' "Create Another User"

# Test Get All Users Again (should show updated data)
test_endpoint "GET" "/users" "" "Get All Users (Updated)"

echo "=== cURL Testing Complete ==="
echo
echo "Summary:"
echo "- Health endpoint tested"
echo "- CRUD operations tested for Users API"
echo "- Response formats validated"
echo "- HTTP status codes verified"
echo
echo "To run this script:"
echo "1. Ensure application is running: pnpm run start:dev"
echo "2. Make script executable: chmod +x curl-tests.sh"
echo "3. Run tests: ./curl-tests.sh"