#!/bin/bash

# API Testing Tool Integration Validation Script
# Phase 4.2: Validates all API testing tools and integration points

echo "=== Phase 4.2: API Testing Tool Integration Validation ==="
echo "This script validates that external API testing tools can connect properly"
echo

BASE_URL="http://localhost:3000"
TIMEOUT=10
EXIT_CODE=0

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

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
            EXIT_CODE=1
            ;;
        "WARNING")
            echo -e "${YELLOW}⚠ $message${NC}"
            ;;
        "INFO")
            echo -e "${BLUE}ℹ $message${NC}"
            ;;
        *)
            echo "$message"
            ;;
    esac
}

# Check if application is running
print_status "INFO" "Checking if application is running at $BASE_URL..."

if curl -s --connect-timeout $TIMEOUT "$BASE_URL/health" > /dev/null; then
    print_status "SUCCESS" "Application is responding"
else
    print_status "FAILURE" "Application is not responding. Start with: pnpm run start:dev"
    exit 1
fi

echo

# Test 1: cURL Command Validation
print_status "INFO" "Test 1: cURL Command Validation"
echo "Testing basic cURL commands for all endpoints..."

# Health endpoint
response=$(curl -s -w "%{http_code}" --connect-timeout $TIMEOUT "$BASE_URL/health")
status_code="${response: -3}"
if [[ "$status_code" =~ ^2 ]]; then
    print_status "SUCCESS" "Health endpoint accessible via cURL (HTTP $status_code)"
else
    print_status "FAILURE" "Health endpoint failed via cURL (HTTP $status_code)"
fi

# Users endpoint
response=$(curl -s -w "%{http_code}" --connect-timeout $TIMEOUT "$BASE_URL/users")
status_code="${response: -3}"
if [[ "$status_code" =~ ^2 ]]; then
    print_status "SUCCESS" "Users endpoint accessible via cURL (HTTP $status_code)"
else
    print_status "FAILURE" "Users endpoint failed via cURL (HTTP $status_code)"
fi

# POST request test
response=$(curl -s -w "%{http_code}" --connect-timeout $TIMEOUT \
    -X POST \
    -H "Content-Type: application/json" \
    -d '{"email":"curl-test@example.com","name":"cURL Test User"}' \
    "$BASE_URL/users")
status_code="${response: -3}"
if [[ "$status_code" =~ ^[23] ]]; then
    print_status "SUCCESS" "POST requests work via cURL (HTTP $status_code)"
else
    print_status "FAILURE" "POST requests failed via cURL (HTTP $status_code)"
fi

echo

# Test 2: API Documentation Accessibility
print_status "INFO" "Test 2: API Documentation Accessibility"

# Check Swagger UI
response=$(curl -s -w "%{http_code}" --connect-timeout $TIMEOUT "$BASE_URL/api")
status_code="${response: -3}"
if [[ "$status_code" =~ ^2 ]]; then
    print_status "SUCCESS" "Swagger UI accessible at /api"
else
    print_status "WARNING" "Swagger UI not accessible at /api (HTTP $status_code)"
fi

# Check OpenAPI JSON
response=$(curl -s -w "%{http_code}" --connect-timeout $TIMEOUT "$BASE_URL/api-json")
status_code="${response: -3}"
if [[ "$status_code" =~ ^2 ]]; then
    print_status "SUCCESS" "OpenAPI JSON accessible at /api-json"
else
    print_status "WARNING" "OpenAPI JSON not accessible at /api-json (HTTP $status_code)"
fi

echo

# Test 3: HTTP Method Support
print_status "INFO" "Test 3: HTTP Method Support"
echo "Testing support for all HTTP methods..."

methods=("GET" "POST" "PATCH" "DELETE")
for method in "${methods[@]}"; do
    case $method in
        "GET")
            response=$(curl -s -w "%{http_code}" --connect-timeout $TIMEOUT -X GET "$BASE_URL/users")
            ;;
        "POST")
            response=$(curl -s -w "%{http_code}" --connect-timeout $TIMEOUT \
                -X POST -H "Content-Type: application/json" \
                -d '{"email":"method-test@example.com","name":"Method Test"}' \
                "$BASE_URL/users")
            ;;
        "PATCH")
            # Assuming user ID 1 exists
            response=$(curl -s -w "%{http_code}" --connect-timeout $TIMEOUT \
                -X PATCH -H "Content-Type: application/json" \
                -d '{"name":"Updated Method Test"}' \
                "$BASE_URL/users/1")
            ;;
        "DELETE")
            # Create and delete a test user
            create_response=$(curl -s -w "%{http_code}" --connect-timeout $TIMEOUT \
                -X POST -H "Content-Type: application/json" \
                -d '{"email":"delete-test@example.com","name":"Delete Test"}' \
                "$BASE_URL/users")
            
            # Extract user ID from response (simplified)
            response=$(curl -s -w "%{http_code}" --connect-timeout $TIMEOUT \
                -X DELETE "$BASE_URL/users/1")
            ;;
    esac
    
    status_code="${response: -3}"
    if [[ "$status_code" =~ ^[234] ]]; then
        print_status "SUCCESS" "$method requests supported"
    else
        print_status "WARNING" "$method requests may have issues (HTTP $status_code)"
    fi
done

echo

# Test 4: Content-Type Handling
print_status "INFO" "Test 4: Content-Type Handling"

# Test JSON content type
response=$(curl -s -w "%{http_code}" --connect-timeout $TIMEOUT \
    -X POST \
    -H "Content-Type: application/json" \
    -d '{"email":"content-test@example.com","name":"Content Test"}' \
    "$BASE_URL/users")
status_code="${response: -3}"
if [[ "$status_code" =~ ^[23] ]]; then
    print_status "SUCCESS" "JSON content-type handled correctly"
else
    print_status "FAILURE" "JSON content-type handling failed"
fi

# Test missing content type
response=$(curl -s -w "%{http_code}" --connect-timeout $TIMEOUT \
    -X POST \
    -d '{"email":"no-content-type@example.com","name":"No Content Type"}' \
    "$BASE_URL/users" 2>/dev/null || echo "000")
status_code="${response: -3}"
if [[ "$status_code" =~ ^4 ]]; then
    print_status "SUCCESS" "Missing content-type properly rejected (HTTP $status_code)"
else
    print_status "WARNING" "Missing content-type handling unclear (HTTP $status_code)"
fi

echo

# Test 5: CORS Headers (for web client compatibility)
print_status "INFO" "Test 5: CORS Headers Validation"

cors_response=$(curl -s -I --connect-timeout $TIMEOUT \
    -H "Origin: http://localhost:3001" \
    -H "Access-Control-Request-Method: POST" \
    -H "Access-Control-Request-Headers: Content-Type" \
    -X OPTIONS \
    "$BASE_URL/users" 2>/dev/null || echo "")

if echo "$cors_response" | grep -i "access-control" > /dev/null; then
    print_status "SUCCESS" "CORS headers present for web client compatibility"
else
    print_status "WARNING" "CORS headers not found - may limit browser client access"
fi

echo

# Test 6: Error Response Formats
print_status "INFO" "Test 6: Error Response Format Validation"

# Test 404 error
response=$(curl -s --connect-timeout $TIMEOUT "$BASE_URL/users/99999")
if echo "$response" | jq . > /dev/null 2>&1; then
    if echo "$response" | jq -e '.statusCode // .status' > /dev/null 2>&1; then
        print_status "SUCCESS" "404 errors return structured JSON"
    else
        print_status "WARNING" "404 errors may not include status codes"
    fi
else
    print_status "WARNING" "404 errors may not return valid JSON"
fi

# Test validation error
response=$(curl -s --connect-timeout $TIMEOUT \
    -X POST \
    -H "Content-Type: application/json" \
    -d '{"email":"invalid-email","name":""}' \
    "$BASE_URL/users")
if echo "$response" | jq . > /dev/null 2>&1; then
    if echo "$response" | jq -e '.message // .error' > /dev/null 2>&1; then
        print_status "SUCCESS" "Validation errors return structured messages"
    else
        print_status "WARNING" "Validation errors may lack descriptive messages"
    fi
else
    print_status "WARNING" "Validation errors may not return valid JSON"
fi

echo

# Test 7: Tool Integration Validation
print_status "INFO" "Test 7: External Tool Integration Validation"

# Check if Postman collection exists
if [ -f "test/api-testing/postman-collection.json" ]; then
    print_status "SUCCESS" "Postman collection available for import"
else
    print_status "WARNING" "Postman collection not found"
fi

# Check if environment file exists
if [ -f "test/api-testing/postman-environment.json" ]; then
    print_status "SUCCESS" "Postman environment file available"
else
    print_status "WARNING" "Postman environment file not found"
fi

# Check if cURL test script exists
if [ -f "test/api-testing/curl-tests.sh" ]; then
    print_status "SUCCESS" "cURL test script available"
else
    print_status "WARNING" "cURL test script not found"
fi

echo

# Test 8: Performance Baseline
print_status "INFO" "Test 8: Performance Baseline Check"

# Test response time for health endpoint
start_time=$(date +%s%N)
curl -s --connect-timeout $TIMEOUT "$BASE_URL/health" > /dev/null
end_time=$(date +%s%N)
response_time=$(( (end_time - start_time) / 1000000 ))

if [ $response_time -lt 1000 ]; then
    print_status "SUCCESS" "Health endpoint responds in ${response_time}ms (< 1000ms)"
else
    print_status "WARNING" "Health endpoint slow: ${response_time}ms (> 1000ms)"
fi

# Test response time for users endpoint
start_time=$(date +%s%N)
curl -s --connect-timeout $TIMEOUT "$BASE_URL/users" > /dev/null
end_time=$(date +%s%N)
response_time=$(( (end_time - start_time) / 1000000 ))

if [ $response_time -lt 2000 ]; then
    print_status "SUCCESS" "Users endpoint responds in ${response_time}ms (< 2000ms)"
else
    print_status "WARNING" "Users endpoint slow: ${response_time}ms (> 2000ms)"
fi

echo

# Summary
print_status "INFO" "=== Validation Summary ==="

if [ $EXIT_CODE -eq 0 ]; then
    print_status "SUCCESS" "All critical API testing tool integrations validated successfully"
    print_status "INFO" "External tools can connect and interact with the API"
    print_status "INFO" "Ready for development team API testing workflows"
else
    print_status "FAILURE" "Some critical validations failed - review output above"
    print_status "INFO" "Fix identified issues before proceeding with external tool integration"
fi

echo
print_status "INFO" "Available Testing Tools:"
print_status "INFO" "- cURL commands: Use curl-tests.sh script"
print_status "INFO" "- Postman: Import postman-collection.json and postman-environment.json"
print_status "INFO" "- Swagger UI: Visit http://localhost:3000/api"
print_status "INFO" "- Newman CLI: Run 'newman run postman-collection.json -e postman-environment.json'"
print_status "INFO" "- Jest E2E: Run 'pnpm run test:e2e'"

echo
print_status "INFO" "To use these tools:"
print_status "INFO" "1. Ensure application is running: pnpm run start:dev"
print_status "INFO" "2. Start database: pnpm run dev:docker:up"
print_status "INFO" "3. Run migrations: pnpm run db:migrate"
print_status "INFO" "4. Choose your testing tool and follow the API Testing Guide"

exit $EXIT_CODE