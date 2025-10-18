# Comprehensive Naming Conventions for 2025 Development

This document provides current best practices for naming conventions across modern development stacks, compiled from industry standards and community consensus as of 2024-2025.

## 1. JavaScript/TypeScript Variables, Functions, Classes

### Variables and Functions
- **Convention**: `camelCase`
- **Reasoning**: Standard across both JavaScript and TypeScript ecosystems, supported by all major style guides

**Examples:**
```javascript
// Variables
const userName = 'john_doe';
const isLoggedIn = true;
const maxRetryAttempts = 3;

// Functions
function calculateTotalPrice(items) { ... }
function getUserById(id) { ... }
const handleSubmitForm = () => { ... };
```

### Classes and Interfaces
- **Convention**: `PascalCase`
- **Reasoning**: Distinguishes constructors and types from regular functions and variables

**Examples:**
```typescript
// Classes
class UserManager { ... }
class PaymentProcessor { ... }

// Interfaces
interface UserProfile { ... }
interface ApiResponse { ... }

// Types
type DatabaseConnection = { ... };
type EventHandler = (event: Event) => void;
```

### Constants
- **Convention**: `UPPER_SNAKE_CASE` for module-level constants, `camelCase` for local constants
- **Reasoning**: Distinguishes immutable values that should never change

**Examples:**
```javascript
// Module constants
const MAX_RETRY_ATTEMPTS = 3;
const API_BASE_URL = 'https://api.example.com';

// Local constants (preferred in modern code)
const defaultOptions = { timeout: 5000 };
```

### Special Considerations
- **Boolean variables**: Use `is`, `has`, or `should` prefixes
- **Private members**: Use `#` for true private fields or `_` prefix for convention-based privacy
- **Observables**: Suffix with `$` when using RxJS

**Examples:**
```typescript
class Component {
  #privateField = 'hidden';
  private _conventionalPrivate = 'internal';
  
  isVisible = true;
  hasPermission = false;
  shouldAutoSave = true;
  
  data$ = new BehaviorSubject(null);
}
```

## 2. Vue.js Components, Props, Events, Slots

### Component Names
- **Convention**: `PascalCase` in JavaScript, `kebab-case` in templates
- **Reasoning**: Distinguishes components from HTML elements, follows Vue.js official style guide

**Examples:**
```vue
<!-- Template usage -->
<UserProfile :user-data="currentUser" @profile-updated="handleUpdate" />
<navigation-menu />

<!-- Component definition -->
<script>
export default {
  name: 'UserProfile'
}
</script>
```

### Component File Names
- **Convention**: `PascalCase.vue` or `kebab-case.vue` (choose one consistently)
- **Reasoning**: PascalCase provides better IDE autocomplete support

**Examples:**
```
// PascalCase approach (recommended)
UserProfile.vue
NavigationMenu.vue
ProductCard.vue

// kebab-case approach
user-profile.vue
navigation-menu.vue
product-card.vue
```

### Props
- **Convention**: `camelCase` in JavaScript, `kebab-case` in templates
- **Reasoning**: Follows HTML attribute conventions while maintaining JavaScript standards

**Examples:**
```vue
<script setup>
// Props definition
const props = defineProps({
  userData: Object,
  isLoading: Boolean,
  maxItems: Number
});
</script>

<template>
  <!-- Template usage -->
  <UserCard 
    :user-data="user" 
    :is-loading="loading" 
    :max-items="10" 
  />
</template>
```

### Events
- **Convention**: `kebab-case` with verb + noun pattern
- **Reasoning**: Follows HTML event naming conventions and provides clear action context

**Examples:**
```vue
<script setup>
const emit = defineEmits([
  'user-updated',
  'form-submitted',
  'item-selected',
  'modal-closed'
]);

// Emit events
emit('user-updated', updatedUser);
emit('form-submitted', formData);
</script>
```

### Slots
- **Convention**: `kebab-case` for named slots
- **Reasoning**: Consistency with HTML attribute naming

**Examples:**
```vue
<template>
  <div class="card">
    <header>
      <slot name="card-header" />
    </header>
    <main>
      <slot name="card-content" />
    </main>
    <footer>
      <slot name="card-footer" />
    </footer>
  </div>
</template>
```

### Composition API Specifics
- **Convention**: `camelCase` for composable functions with `use` prefix
- **Reasoning**: Follows React hooks convention and Vue composables standard

**Examples:**
```javascript
// Composables
function useUserAuth() { ... }
function useLocalStorage() { ... }
function useApiClient() { ... }

// Reactive references
const isLoading = ref(false);
const userData = reactive({});
const computedValue = computed(() => ...);
```

## 3. Node.js Modules, Packages, APIs

### Package Names
- **Convention**: `kebab-case` (lowercase with hyphens)
- **Reasoning**: npm requires lowercase names, kebab-case is most common and readable

**Examples:**
```json
{
  "name": "user-authentication",
  "name": "data-validator",
  "name": "api-client-helper"
}
```

### Module Files
- **Convention**: `kebab-case` for files, `camelCase` for exports
- **Reasoning**: File system compatibility while maintaining JavaScript conventions

**Examples:**
```javascript
// Files
user-service.js
database-connection.js
email-validator.js

// Exports
export class UserService { ... }
export function validateEmail() { ... }
export const databaseConnection = { ... };
```

### API Endpoints
- **Convention**: `kebab-case` for URLs, RESTful patterns
- **Reasoning**: HTTP standards and consistency with web conventions

**Examples:**
```javascript
// RESTful API endpoints
GET    /api/v1/users
POST   /api/v1/users
GET    /api/v1/users/:id
PUT    /api/v1/users/:id
DELETE /api/v1/users/:id

// Nested resources
GET    /api/v1/users/:userId/orders
POST   /api/v1/users/:userId/orders
GET    /api/v1/order-history
```

### Environment Configuration
- **Convention**: Module organization by domain, clear separation of concerns
- **Reasoning**: Scalability and maintainability for large applications

**Examples:**
```
src/
├── controllers/
│   ├── user-controller.js
│   └── order-controller.js
├── services/
│   ├── user-service.js
│   └── payment-service.js
├── models/
│   ├── user-model.js
│   └── order-model.js
└── utils/
    ├── email-validator.js
    └── date-formatter.js
```

## 4. Database Tables, Columns, Indexes

### Tables
- **Convention**: `snake_case`, plural nouns
- **Reasoning**: SQL compatibility, clear data representation, modern consensus

**Examples:**
```sql
-- Table names
users
user_profiles
order_items
payment_methods
audit_logs
```

### Columns
- **Convention**: `snake_case`, singular descriptive names
- **Reasoning**: Consistency with SQL standards, readability

**Examples:**
```sql
-- Column examples
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    email_address VARCHAR(255) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    has_verified_email BOOLEAN DEFAULT false
);
```

### Primary Keys and Foreign Keys
- **Convention**: `id` for primary keys, `table_name_id` for foreign keys
- **Reasoning**: Clear relationships, consistent patterns

**Examples:**
```sql
-- Primary and foreign keys
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    shipping_address_id INTEGER REFERENCES addresses(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Indexes
- **Convention**: Descriptive names with prefixes indicating type
- **Reasoning**: Clear purpose identification, maintenance ease

**Examples:**
```sql
-- Index naming
CREATE INDEX idx_users_email ON users(email_address);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE UNIQUE INDEX uniq_users_email ON users(email_address);
```

### Boolean Columns
- **Convention**: `is_`, `has_`, `can_`, `should_` prefixes
- **Reasoning**: Self-documenting code, clear boolean intent

**Examples:**
```sql
-- Boolean columns
is_active
is_deleted
has_premium_account
can_edit_posts
should_send_notifications
```

## 5. CSS Classes, IDs, Custom Properties

### CSS Classes (BEM Methodology)
- **Convention**: Block__Element--Modifier pattern
- **Reasoning**: Component-based architecture, specificity control, maintainability

**Examples:**
```css
/* Block */
.user-card { ... }

/* Element */
.user-card__header { ... }
.user-card__avatar { ... }
.user-card__name { ... }

/* Modifier */
.user-card--premium { ... }
.user-card--compact { ... }
.user-card__avatar--large { ... }
```

### Utility Classes (Atomic CSS)
- **Convention**: Descriptive, single-purpose classes
- **Reasoning**: Reusability, consistency, rapid development

**Examples:**
```css
/* Utility classes */
.text-center { text-align: center; }
.margin-bottom-lg { margin-bottom: 2rem; }
.display-flex { display: flex; }
.color-primary { color: var(--color-primary); }
```

### IDs
- **Convention**: `camelCase`, semantic and unique
- **Reasoning**: JavaScript compatibility, specificity control

**Examples:**
```css
/* IDs for specific elements */
#mainNavigation { ... }
#userProfileModal { ... }
#searchResultsContainer { ... }
```

### CSS Custom Properties (CSS Variables)
- **Convention**: `--kebab-case` with descriptive hierarchy
- **Reasoning**: CSS specification compliance, clear value hierarchy

**Examples:**
```css
:root {
  /* Color system */
  --color-primary: #007bff;
  --color-secondary: #6c757d;
  --color-success: #28a745;
  --color-danger: #dc3545;
  
  /* Spacing system */
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 2rem;
  
  /* Typography */
  --font-size-small: 0.875rem;
  --font-size-base: 1rem;
  --font-size-large: 1.25rem;
  --font-weight-normal: 400;
  --font-weight-bold: 700;
  
  /* Layout */
  --container-max-width: 1200px;
  --header-height: 60px;
  --sidebar-width: 250px;
}
```

### Component-Specific Variables
- **Convention**: Component namespace prefix
- **Reasoning**: Scope isolation, component encapsulation

**Examples:**
```css
.button {
  --button-background: var(--color-primary);
  --button-color: white;
  --button-padding: var(--spacing-sm) var(--spacing-md);
  --button-border-radius: 4px;
  
  background: var(--button-background);
  color: var(--button-color);
  padding: var(--button-padding);
  border-radius: var(--button-border-radius);
}

.button--secondary {
  --button-background: var(--color-secondary);
}
```

## 6. File and Directory Naming

### Project Structure
- **Convention**: `kebab-case` for directories, descriptive organization
- **Reasoning**: Cross-platform compatibility, readability, standard practice

**Examples:**
```
project-root/
├── src/
│   ├── components/
│   ├── services/
│   ├── utils/
│   ├── assets/
│   │   ├── images/
│   │   ├── styles/
│   │   └── fonts/
│   └── pages/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── docs/
├── config/
└── scripts/
```

### File Naming
- **Convention**: `kebab-case` for general files, `PascalCase` for components
- **Reasoning**: Consistency, cross-platform compatibility, framework conventions

**Examples:**
```
// General files
user-service.js
api-client.js
date-utils.js
email-validator.js

// Component files (React/Vue)
UserProfile.jsx
NavigationMenu.vue
ProductCard.tsx

// Configuration files
webpack.config.js
jest.config.js
eslint.config.js

// Documentation
api-documentation.md
setup-guide.md
deployment-notes.md
```

### Asset Files
- **Convention**: Descriptive names with categories
- **Reasoning**: Organization, searchability, cache management

**Examples:**
```
assets/
├── images/
│   ├── icons/
│   │   ├── user-icon.svg
│   │   ├── search-icon.svg
│   │   └── menu-icon.svg
│   ├── logos/
│   │   ├── company-logo.png
│   │   └── company-logo-white.png
│   └── backgrounds/
│       ├── hero-background.jpg
│       └── pattern-background.svg
├── fonts/
│   ├── roboto-regular.woff2
│   ├── roboto-bold.woff2
│   └── inter-variable.woff2
└── styles/
    ├── global.css
    ├── variables.css
    └── components.css
```

### Versioning in File Names
- **Convention**: Semantic versioning for releases, timestamps for iterations
- **Reasoning**: Clear progression, easy sorting, team collaboration

**Examples:**
```
// Version releases
api-documentation-v1.2.0.md
user-guide-v2.0.0.pdf

// Dated iterations
meeting-notes-2024-10-11.md
design-mockup-2024-10-11.fig
database-backup-2024-10-11.sql
```

## 7. Git Branches, Commits, Tags

### Branch Naming
- **Convention**: `type/description` format with lowercase and hyphens
- **Reasoning**: Clear categorization, team collaboration, automated tooling support

**Branch Types:**
```
feature/user-authentication
feature/payment-integration
feature/search-functionality

bugfix/header-alignment
bugfix/memory-leak-fix
bugfix/validation-error

hotfix/security-vulnerability
hotfix/critical-data-loss

release/v1.2.0
release/v2.0.0-beta

chore/update-dependencies
chore/configure-ci
chore/cleanup-unused-code
```

### With Ticket Numbers
- **Convention**: Include ticket ID for traceability
- **Reasoning**: Project management integration, clear task linkage

**Examples:**
```
feature/PROJ-123-user-authentication
bugfix/PROJ-456-header-alignment
hotfix/PROJ-789-security-patch
```

### Commit Messages (Conventional Commits)
- **Convention**: `type(scope): description` format
- **Reasoning**: Automated changelog generation, semantic versioning, clear history

**Commit Types:**
```
feat: add user authentication system
fix: resolve memory leak in data processing
docs: update API documentation
style: format code according to style guide
refactor: restructure user service layer
test: add unit tests for validation utilities
chore: update project dependencies
```

**With Scope:**
```
feat(auth): implement JWT token validation
fix(ui): resolve button alignment issue
docs(api): add endpoint documentation
test(utils): add date formatter tests
```

**Breaking Changes:**
```
feat!: redesign user authentication API

BREAKING CHANGE: The authentication endpoint now requires 
a different request format. See migration guide for details.
```

### Git Tags
- **Convention**: Semantic versioning with `v` prefix
- **Reasoning**: Clear release identification, automated deployment triggers

**Examples:**
```
v1.0.0          # Major release
v1.1.0          # Minor release (new features)
v1.1.1          # Patch release (bug fixes)
v2.0.0-beta.1   # Pre-release
v2.0.0-alpha.3  # Alpha release
```

### Tag Descriptions
- **Convention**: Include release notes and major changes
- **Reasoning**: Clear communication, deployment tracking

**Examples:**
```bash
git tag -a v1.2.0 -m "Release v1.2.0

New Features:
- User profile management
- Enhanced search functionality
- Email notifications

Bug Fixes:
- Fixed authentication timeout
- Resolved UI rendering issues

Breaking Changes:
- Updated API response format"
```

## 8. Environment Variables

### Variable Naming
- **Convention**: `UPPER_SNAKE_CASE` with descriptive prefixes
- **Reasoning**: System convention, clear identification, environment separation

**Examples:**
```bash
# Database configuration
DATABASE_URL=postgresql://localhost:5432/myapp
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=myapp_production
DATABASE_USERNAME=app_user
DATABASE_PASSWORD=secure_password

# API configuration
API_BASE_URL=https://api.example.com
API_KEY=your-api-key-here
API_TIMEOUT_MS=5000
API_RATE_LIMIT=1000

# Application settings
APP_ENV=production
APP_DEBUG=false
APP_PORT=3000
APP_SECRET_KEY=your-secret-key

# Feature flags
FEATURE_ENABLE_ANALYTICS=true
FEATURE_ENABLE_CACHING=true
FEATURE_ENABLE_DARK_MODE=false

# Third-party services
STRIPE_PUBLIC_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
SENDGRID_API_KEY=SG....
REDIS_URL=redis://localhost:6379
```

### Boolean Variables
- **Convention**: Use `_ENABLED/_DISABLED` or `true/false` values
- **Reasoning**: Clear boolean intent, consistent parsing

**Examples:**
```bash
# Boolean patterns
FEATURE_ANALYTICS_ENABLED=true
DEBUG_MODE_ENABLED=false
SSL_VERIFICATION_DISABLED=false
CACHE_ENABLED=true
```

### Service Grouping
- **Convention**: Group related variables with consistent prefixes
- **Reasoning**: Organization, easy filtering, service isolation

**Examples:**
```bash
# Email service
EMAIL_SMTP_HOST=smtp.gmail.com
EMAIL_SMTP_PORT=587
EMAIL_FROM_ADDRESS=noreply@example.com
EMAIL_TEMPLATES_PATH=/app/templates

# Storage service
STORAGE_TYPE=s3
STORAGE_S3_BUCKET=my-app-assets
STORAGE_S3_REGION=us-east-1
STORAGE_LOCAL_PATH=/uploads

# Monitoring
MONITORING_ENABLED=true
MONITORING_SENTRY_DSN=https://...
MONITORING_LOG_LEVEL=info
```

## 9. Configuration Files

### File Naming
- **Convention**: Technology-specific patterns with environment suffixes
- **Reasoning**: Tool recognition, environment management, standard practice

**Examples:**
```
# Framework configurations
package.json
tsconfig.json
webpack.config.js
vite.config.ts
jest.config.js
cypress.config.js

# Environment-specific configs
config.development.json
config.production.json
config.staging.json

# Docker configurations
Dockerfile
docker-compose.yml
docker-compose.prod.yml

# CI/CD configurations
.github/workflows/deploy.yml
.gitlab-ci.yml
azure-pipelines.yml

# Linting and formatting
.eslintrc.json
.prettierrc.json
.editorconfig
```

### Environment Configuration Structure
- **Convention**: Hierarchical organization with environment overrides
- **Reasoning**: DRY principle, clear inheritance, environment isolation

**Examples:**
```javascript
// config/default.json
{
  "app": {
    "name": "My Application",
    "port": 3000,
    "logLevel": "info"
  },
  "database": {
    "host": "localhost",
    "port": 5432,
    "name": "myapp"
  },
  "features": {
    "analytics": false,
    "caching": true
  }
}

// config/production.json
{
  "app": {
    "port": 8080,
    "logLevel": "warn"
  },
  "database": {
    "host": "prod-db.example.com",
    "ssl": true
  },
  "features": {
    "analytics": true
  }
}
```

### TypeScript Configuration
- **Convention**: Modular configs with clear inheritance
- **Reasoning**: Maintainability, reusability, clear build targets

**Examples:**
```javascript
// tsconfig.json (base)
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}

// tsconfig.build.json (production builds)
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "dist",
    "declaration": true,
    "removeComments": true
  },
  "exclude": ["**/*.test.ts", "**/*.spec.ts"]
}
```

## 10. Testing Files and Test Cases

### Test File Naming
- **Convention**: `*.test.*` or `*.spec.*` with framework support
- **Reasoning**: Framework recognition, clear test identification

**Examples:**
```
# Unit tests
user-service.test.js
date-utils.spec.ts
UserProfile.test.tsx

# Integration tests
api-integration.test.js
database-connection.spec.ts

# End-to-end tests
user-registration.e2e.test.js
checkout-flow.e2e.spec.ts
```

### Test Directory Structure
- **Convention**: Mirror source structure or centralized test directory
- **Reasoning**: Easy navigation, logical organization

**Examples:**
```
# Option 1: Alongside source files
src/
├── components/
│   ├── UserProfile.tsx
│   ├── UserProfile.test.tsx
│   ├── Navigation.tsx
│   └── Navigation.test.tsx
└── services/
    ├── user-service.ts
    └── user-service.test.ts

# Option 2: Centralized test directory
tests/
├── unit/
│   ├── components/
│   │   ├── UserProfile.test.tsx
│   │   └── Navigation.test.tsx
│   └── services/
│       └── user-service.test.ts
├── integration/
│   └── api/
│       └── user-endpoints.test.ts
└── e2e/
    ├── user-flows/
    │   ├── registration.e2e.test.ts
    │   └── checkout.e2e.test.ts
    └── admin-flows/
        └── user-management.e2e.test.ts
```

### Test Case Naming
- **Convention**: Descriptive names that read like specifications
- **Reasoning**: Self-documenting tests, clear intent, maintainability

**Examples:**
```javascript
// BDD-style naming
describe('UserService', () => {
  describe('when creating a new user', () => {
    it('should create user with valid data', () => { ... });
    it('should throw error when email is invalid', () => { ... });
    it('should hash password before saving', () => { ... });
  });
  
  describe('when updating user profile', () => {
    it('should update only provided fields', () => { ... });
    it('should maintain email uniqueness', () => { ... });
    it('should validate required fields', () => { ... });
  });
});

// Should/When pattern
describe('calculateTotalPrice', () => {
  it('should return zero when cart is empty', () => { ... });
  it('should apply discount when user has coupon', () => { ... });
  it('should include tax when tax rate is provided', () => { ... });
  it('should throw error when items array is null', () => { ... });
});
```

### Test Method Organization
- **Convention**: Arrange-Act-Assert (AAA) pattern with clear setup
- **Reasoning**: Consistent structure, easy debugging, clear test phases

**Examples:**
```javascript
// AAA Pattern
test('should calculate correct total with tax and discount', () => {
  // Arrange
  const items = [
    { price: 100, quantity: 2 },
    { price: 50, quantity: 1 }
  ];
  const taxRate = 0.08;
  const discountPercent = 10;
  
  // Act
  const total = calculateTotal(items, taxRate, discountPercent);
  
  // Assert
  expect(total).toBe(243); // (250 - 25) * 1.08
});

// Given-When-Then pattern
test('given valid user data, when creating user, then should return user with id', async () => {
  // Given
  const userData = {
    email: 'test@example.com',
    password: 'securePassword123',
    name: 'Test User'
  };
  
  // When
  const result = await userService.createUser(userData);
  
  // Then
  expect(result).toHaveProperty('id');
  expect(result.email).toBe(userData.email);
  expect(result.password).not.toBe(userData.password); // Should be hashed
});
```

### Mock and Fixture Naming
- **Convention**: Descriptive names with clear purpose
- **Reasoning**: Test maintainability, clear test data purpose

**Examples:**
```javascript
// Mock naming
const mockUserService = {
  createUser: jest.fn(),
  getUserById: jest.fn(),
  updateUser: jest.fn()
};

const mockValidUser = {
  id: 1,
  email: 'valid@example.com',
  name: 'Valid User'
};

const mockInvalidUserData = {
  email: 'invalid-email',
  name: ''
};

// Fixture files
tests/
├── fixtures/
│   ├── valid-user-data.json
│   ├── invalid-user-data.json
│   ├── sample-api-responses.json
│   └── test-database-seed.sql
```

## Summary

These naming conventions provide a solid foundation for 2025 development projects. Key principles across all categories:

1. **Consistency**: Pick a convention and stick to it across your entire project
2. **Clarity**: Names should be self-documenting and immediately understandable
3. **Context**: Names should provide enough context to understand purpose and scope
4. **Team Agreement**: Establish conventions early and document them for your team
5. **Tool Support**: Choose conventions that work well with your development tools and IDEs
6. **Future-Proofing**: Consider how naming choices will scale as your project grows

Remember that these are guidelines based on current industry best practices. The most important factor is consistency within your project and team. Adapt these conventions to fit your specific needs while maintaining the core principles of clarity and consistency.