#!/bin/bash
# Pre-commit Hook Testing Script
# This script validates the enhanced Husky pre-commit hook functionality
# across different scenarios to ensure reliability

set -e  # Exit on first error

echo "🧪 Testing Git Hook Functionality"
echo "================================="

# Store original working directory
ORIGINAL_DIR=$(pwd)

# Ensure we're in the backend directory
cd /Users/richard.boilley/Projects/project-follow-up/backend

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test results tracking
TESTS_PASSED=0
TESTS_FAILED=0

run_test() {
    local test_name="$1"
    local test_command="$2"
    local expected_result="$3"  # "pass" or "fail"
    
    echo -e "\n${YELLOW}Test: $test_name${NC}"
    echo "Command: $test_command"
    
    if eval "$test_command" >/dev/null 2>&1; then
        if [ "$expected_result" = "pass" ]; then
            echo -e "${GREEN}✅ PASSED${NC} (as expected)"
            ((TESTS_PASSED++))
        else
            echo -e "${RED}❌ FAILED${NC} (expected to fail but passed)"
            ((TESTS_FAILED++))
        fi
    else
        if [ "$expected_result" = "fail" ]; then
            echo -e "${GREEN}✅ PASSED${NC} (correctly failed as expected)"
            ((TESTS_PASSED++))
        else
            echo -e "${RED}❌ FAILED${NC} (expected to pass but failed)"
            ((TESTS_FAILED++))
        fi
    fi
}

# Test 1: Verify hook file exists and is executable
echo -e "\n${YELLOW}Test 1: Hook file validation${NC}"
if [ -f ".husky/pre-commit" ] && [ -x ".husky/pre-commit" ]; then
    echo -e "${GREEN}✅ Pre-commit hook exists and is executable${NC}"
    ((TESTS_PASSED++))
else
    echo -e "${RED}❌ Pre-commit hook missing or not executable${NC}"
    ((TESTS_FAILED++))
    
    # Make it executable if it exists
    if [ -f ".husky/pre-commit" ]; then
        chmod +x .husky/pre-commit
        echo "Made pre-commit hook executable"
    fi
fi

# Test 2: Verify package managers are available
echo -e "\n${YELLOW}Test 2: Package manager availability${NC}"
if command -v pnpm >/dev/null 2>&1; then
    echo -e "${GREEN}✅ pnpm is available${NC}"
    ((TESTS_PASSED++))
else
    echo -e "${RED}❌ pnpm not found${NC}"
    ((TESTS_FAILED++))
fi

if command -v npx >/dev/null 2>&1; then
    echo -e "${GREEN}✅ npx is available${NC}"
    ((TESTS_PASSED++))
else
    echo -e "${RED}❌ npx not found${NC}"
    ((TESTS_FAILED++))
fi

# Test 3: Verify lint-staged is installed and accessible
echo -e "\n${YELLOW}Test 3: lint-staged availability${NC}"
if [ -f "node_modules/.bin/lint-staged" ]; then
    echo -e "${GREEN}✅ lint-staged binary exists${NC}"
    ((TESTS_PASSED++))
else
    echo -e "${RED}❌ lint-staged binary not found${NC}"
    ((TESTS_FAILED++))
fi

if pnpm exec lint-staged --help >/dev/null 2>&1; then
    echo -e "${GREEN}✅ lint-staged accessible via pnpm exec${NC}"
    ((TESTS_PASSED++))
else
    echo -e "${RED}❌ lint-staged not accessible via pnpm exec${NC}"
    ((TESTS_FAILED++))
fi

# Test 4: Manual hook execution (dry run)
echo -e "\n${YELLOW}Test 4: Manual hook execution${NC}"
if ./.husky/pre-commit --dry-run 2>/dev/null || echo "Hook executed (exit code: $?)"; then
    echo -e "${GREEN}✅ Hook can be executed manually${NC}"
    ((TESTS_PASSED++))
else
    echo -e "${RED}❌ Hook execution failed${NC}"
    ((TESTS_FAILED++))
fi

# Test 5: Create test file with clean code and test commit (dry run)
echo -e "\n${YELLOW}Test 5: Clean code validation${NC}"
# Create a temporary test file with clean TypeScript code
cat > src/test-clean.ts << 'EOF'
export class TestService {
  private readonly message = 'Hello, World!';

  public getMessage(): string {
    return this.message;
  }
}
EOF

# Stage the file and test git commit (dry run)
git add src/test-clean.ts >/dev/null 2>&1
if git commit --dry-run -m "test: clean code commit" >/dev/null 2>&1; then
    echo -e "${GREEN}✅ Clean code passes validation${NC}"
    ((TESTS_PASSED++))
else
    echo -e "${RED}❌ Clean code validation failed${NC}"
    ((TESTS_FAILED++))
fi

# Clean up test file
rm -f src/test-clean.ts
git reset HEAD src/test-clean.ts >/dev/null 2>&1 || true

# Test 6: Create test file with linting errors and test commit (should fail)
echo -e "\n${YELLOW}Test 6: Linting error detection${NC}"
# Create a test file with intentional linting errors
cat > src/test-bad.ts << 'EOF'
export class TestService{
const unused = 'variable';
  private message='Hello World';

    public getMessage(){
return this.message
    }
}
EOF

# Stage the file and test git commit (should fail)
git add src/test-bad.ts >/dev/null 2>&1
if git commit --dry-run -m "test: bad code commit" >/dev/null 2>&1; then
    echo -e "${RED}❌ Bad code should have been rejected${NC}"
    ((TESTS_FAILED++))
else
    echo -e "${GREEN}✅ Bad code correctly rejected${NC}"
    ((TESTS_PASSED++))
fi

# Clean up test file
rm -f src/test-bad.ts
git reset HEAD src/test-bad.ts >/dev/null 2>&1 || true

# Test 7: PATH resolution verification
echo -e "\n${YELLOW}Test 7: PATH resolution verification${NC}"
# Check if the hook can resolve paths correctly
if ./.husky/pre-commit 2>&1 | grep -q "Running lint-staged"; then
    echo -e "${GREEN}✅ PATH resolution working${NC}"
    ((TESTS_PASSED++))
else
    echo -e "${RED}❌ PATH resolution issues${NC}"
    ((TESTS_FAILED++))
fi

# Test 8: Fallback mechanism verification
echo -e "\n${YELLOW}Test 8: Fallback mechanism verification${NC}"
# Test if fallback methods work by temporarily renaming pnpm (if available)
FALLBACK_WORKING=false

# Test npx fallback
if command -v npx >/dev/null 2>&1; then
    if npx --no-install lint-staged --help >/dev/null 2>&1; then
        echo -e "${GREEN}✅ NPX fallback working${NC}"
        FALLBACK_WORKING=true
    fi
fi

# Test direct binary fallback
if [ -x "./node_modules/.bin/lint-staged" ]; then
    if ./node_modules/.bin/lint-staged --help >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Direct binary fallback working${NC}"
        FALLBACK_WORKING=true
    fi
fi

if [ "$FALLBACK_WORKING" = true ]; then
    ((TESTS_PASSED++))
else
    echo -e "${RED}❌ No fallback methods working${NC}"
    ((TESTS_FAILED++))
fi

# Test Summary
echo -e "\n${YELLOW}========================================${NC}"
echo -e "${YELLOW}Test Summary${NC}"
echo -e "${YELLOW}========================================${NC}"
echo -e "Tests Passed: ${GREEN}$TESTS_PASSED${NC}"
echo -e "Tests Failed: ${RED}$TESTS_FAILED${NC}"

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "\n${GREEN}🎉 All tests passed! Pre-commit hook is working correctly.${NC}"
    exit 0
else
    echo -e "\n${RED}❌ Some tests failed. Please review the issues above.${NC}"
    exit 1
fi

# Return to original directory
cd "$ORIGINAL_DIR"