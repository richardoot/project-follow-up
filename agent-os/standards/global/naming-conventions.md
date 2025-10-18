# Naming Conventions Standards

## JavaScript & TypeScript Naming

**Use camelCase for variables, functions, and properties.**  
Apply camelCase naming consistently for local variables, function names, and object properties.  

*Why?* Follows JavaScript/TypeScript conventions and ensures consistency with the ecosystem.

**Example:**
```typescript
// ✅ Variables and functions
const userAge = 25
const isLoggedIn = true
const calculateTotalPrice = (price: number, tax: number) => price + tax

// ✅ Object properties
const userProfile = {
  firstName: 'John',
  lastName: 'Doe',
  emailAddress: 'john.doe@example.com',
  isEmailVerified: false
}

// ✅ Method names
class UserService {
  findActiveUsers(): User[] { }
  updateUserProfile(userId: string, data: UserData): Promise<User> { }
  deleteUserAccount(userId: string): Promise<void> { }
}
```

**Use PascalCase for classes, interfaces, types, and enums.**  
Apply PascalCase for all type definitions and constructors to distinguish them from values.  

*Why?* Clearly distinguishes types from values and follows TypeScript/JavaScript conventions.

**Example:**
```typescript
// ✅ Classes
class UserManager {
  constructor(private apiClient: ApiClient) {}
}

class PaymentProcessor {
  processPayment(amount: Money): Promise<PaymentResult> { }
}

// ✅ Interfaces
interface ApiResponse<T> {
  data: T
  status: ResponseStatus
  message?: string
}

interface UserRepository {
  findById(id: string): Promise<User | null>
  save(user: User): Promise<void>
}

// ✅ Types
type UserRole = 'admin' | 'user' | 'guest'
type ApiError = ValidationError | NetworkError | ServerError

// ✅ Enums
enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered'
}
```

**Use UPPER_SNAKE_CASE for module-level constants.**  
Apply UPPER_SNAKE_CASE for configuration values and module constants that never change.  

*Why?* Makes constants easily identifiable and follows established conventions for immutable values.

**Example:**
```typescript
// ✅ Module constants
export const DEFAULT_PAGE_SIZE = 20
export const MAX_FILE_UPLOAD_SIZE = 10 * 1024 * 1024 // 10MB
export const API_TIMEOUT_DURATION = 30000
export const SUPPORTED_IMAGE_FORMATS = ['jpg', 'png', 'webp'] as const

// ✅ Environment variables
const DATABASE_URL = process.env.DATABASE_URL!
const JWT_SECRET_KEY = process.env.JWT_SECRET_KEY!
const REDIS_CONNECTION_STRING = process.env.REDIS_URL!

// ✅ Configuration objects (use camelCase for properties)
const databaseConfig = {
  host: DATABASE_HOST,
  port: DATABASE_PORT,
  maxConnections: MAX_DATABASE_CONNECTIONS,
  retryAttempts: DEFAULT_RETRY_ATTEMPTS
} as const
```

## Vue.js Component Naming

**Use PascalCase for component names in JavaScript, kebab-case in templates.**  
Follow Vue.js naming conventions for components to ensure proper registration and usage.  

*Why?* Follows Vue.js official style guide and ensures compatibility with HTML parsing rules.

**Example:**
```typescript
// ✅ Component registration
export default defineComponent({
  name: 'UserProfileCard'
})

// ✅ Component imports
import UserProfileCard from '@/components/UserProfileCard.vue'
import NavigationMenu from '@/components/NavigationMenu.vue'
import ProductSearchForm from '@/components/ProductSearchForm.vue'
```

```vue
<!-- ✅ Template usage with kebab-case -->
<template>
  <div>
    <navigation-menu />
    <user-profile-card :user="currentUser" />
    <product-search-form @search="handleSearch" />
  </div>
</template>
```

**Use camelCase for props in JavaScript, kebab-case in templates.**  
Maintain consistency between JavaScript prop definitions and template usage.  

*Why?* Follows Vue.js conventions and HTML attribute parsing rules while maintaining JavaScript consistency.

**Example:**
```vue
<script setup lang="ts">
// ✅ Props definition in camelCase
interface Props {
  userId: string
  isVisible: boolean
  maxItemCount: number
  onItemSelected?: (item: Item) => void
}

const props = defineProps<Props>()
</script>

<template>
  <!-- ✅ Template usage in kebab-case -->
  <user-list 
    :user-id="currentUserId"
    :is-visible="showUserList"
    :max-item-count="50"
    @item-selected="handleItemSelection"
  />
</template>
```

**Use kebab-case for event names with verb-noun pattern.**  
Create clear, descriptive event names that indicate what happened.  

*Why?* Makes event flow clear and follows HTML attribute conventions for custom events.

**Example:**
```vue
<script setup lang="ts">
// ✅ Event definitions
interface Emits {
  'user-updated': [user: User]
  'form-submitted': [formData: FormData]
  'item-selected': [item: Item]
  'modal-closed': []
  'data-loaded': [data: ApiResponse]
}

const emit = defineEmits<Emits>()

const handleSubmit = (data: FormData) => {
  emit('form-submitted', data)
}
</script>

<template>
  <!-- ✅ Event listening -->
  <user-form 
    @user-updated="refreshUserList"
    @form-submitted="saveUserData"
    @modal-closed="hideModal"
  />
</template>
```

## File & Directory Structure

**Use kebab-case for directories and most files.**  
Apply kebab-case naming for consistent, readable file system organization.  

*Why?* Avoids case sensitivity issues across operating systems and maintains consistency.

**Example:**
```
src/
├── components/
│   ├── user-profile/
│   │   ├── UserProfile.vue
│   │   ├── user-profile.test.ts
│   │   └── user-profile.stories.ts
│   └── navigation/
│       ├── NavigationMenu.vue
│       ├── navigation-item.vue
│       └── navigation-breadcrumb.vue
├── composables/
│   ├── use-api.ts
│   ├── use-local-storage.ts
│   └── use-form-validation.ts
├── services/
│   ├── user-service.ts
│   ├── payment-service.ts
│   └── notification-service.ts
└── utils/
    ├── date-helpers.ts
    ├── string-formatters.ts
    └── validation-rules.ts
```

**Use PascalCase for Vue component files.**  
Component files should use PascalCase to match the component name and distinguish them from other files.  

*Why?* Makes components easily identifiable and matches the component's export name.

**Example:**
```
components/
├── UserProfileCard.vue
├── NavigationMenu.vue
├── ProductSearchForm.vue
├── ShoppingCartItem.vue
└── PaymentMethodSelector.vue

pages/
├── HomePage.vue
├── UserDashboard.vue
├── ProductCatalog.vue
└── CheckoutProcess.vue
```

## Database Naming Conventions

**Use snake_case for table and column names.**  
Apply snake_case consistently for database identifiers to ensure compatibility across database systems.  

*Why?* Provides consistency across database systems and avoids case sensitivity issues.

**Example:**
```sql
-- ✅ Table names (plural nouns)
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  date_of_birth DATE,
  is_email_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_profiles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  bio TEXT,
  profile_image_url VARCHAR(500),
  social_media_links JSONB,
  privacy_settings JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id),
  product_id INTEGER REFERENCES products(id),
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL
);
```

**Use descriptive names for indexes and constraints.**  
Create clear, descriptive names that indicate the purpose and fields involved.  

*Why?* Makes database maintenance easier and provides clear documentation of database structure.

**Example:**
```sql
-- ✅ Index naming
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);
CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_orders_status_created_at ON orders(status, created_at);

-- ✅ Unique constraint naming
ALTER TABLE users ADD CONSTRAINT uniq_users_email UNIQUE (email);
ALTER TABLE user_profiles ADD CONSTRAINT uniq_user_profiles_user_id UNIQUE (user_id);

-- ✅ Foreign key constraint naming
ALTER TABLE user_profiles 
ADD CONSTRAINT fk_user_profiles_user_id 
FOREIGN KEY (user_id) REFERENCES users(id);

-- ✅ Check constraint naming
ALTER TABLE orders 
ADD CONSTRAINT chk_orders_total_amount_positive 
CHECK (total_amount > 0);
```

## CSS & Styling Conventions

**Use BEM methodology for CSS class names.**  
Apply Block-Element-Modifier pattern for maintainable and scalable CSS architecture.  

*Why?* Prevents CSS conflicts, makes component relationships clear, and improves maintainability.

**Example:**
```css
/* ✅ BEM naming structure */
.user-card { /* Block */
  display: flex;
  padding: 1rem;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.user-card__avatar { /* Element */
  width: 48px;
  height: 48px;
  border-radius: 50%;
  margin-right: 1rem;
}

.user-card__content { /* Element */
  flex: 1;
}

.user-card__name { /* Element */
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.user-card__email { /* Element */
  color: #666;
  font-size: 0.9rem;
}

.user-card--featured { /* Modifier */
  border-color: #007bff;
  background-color: #f8f9fa;
}

.user-card--compact { /* Modifier */
  padding: 0.5rem;
}

.user-card--compact .user-card__avatar {
  width: 32px;
  height: 32px;
}
```

**Use kebab-case for CSS custom properties with hierarchical organization.**  
Create organized, maintainable custom property naming that reflects the design system structure.  

*Why?* Creates clear hierarchy, improves maintainability, and makes the design system more discoverable.

**Example:**
```css
:root {
  /* ✅ Color system */
  --color-primary-50: #eff6ff;
  --color-primary-100: #dbeafe;
  --color-primary-500: #3b82f6;
  --color-primary-900: #1e3a8a;
  
  --color-semantic-success: var(--color-green-500);
  --color-semantic-warning: var(--color-yellow-500);
  --color-semantic-error: var(--color-red-500);
  
  /* ✅ Spacing system */
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  
  /* ✅ Typography */
  --font-family-primary: 'Inter', sans-serif;
  --font-family-mono: 'Fira Code', monospace;
  
  --font-size-xs: 0.75rem;
  --font-size-sm: 0.875rem;
  --font-size-base: 1rem;
  --font-size-lg: 1.125rem;
  --font-size-xl: 1.25rem;
  
  /* ✅ Component-specific tokens */
  --button-padding-y: var(--spacing-sm);
  --button-padding-x: var(--spacing-md);
  --button-border-radius: 0.375rem;
  
  --card-padding: var(--spacing-lg);
  --card-border-radius: 0.5rem;
  --card-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
```

## Git Workflow Conventions

**Use conventional commit format for clear history.**  
Follow conventional commits specification for automated changelog generation and semantic versioning.  

*Why?* Enables automated tooling, makes commit history searchable, and clarifies the impact of changes.

**Example:**
```bash
# ✅ Conventional commit format
git commit -m "feat(auth): add OAuth2 login integration"
git commit -m "fix(api): resolve user profile update validation"
git commit -m "docs(readme): update installation instructions"
git commit -m "refactor(components): extract reusable form validation"
git commit -m "test(user-service): add unit tests for password reset"
git commit -m "chore(deps): upgrade Vue to 3.4.0"

# ✅ Breaking changes
git commit -m "feat(api)!: remove deprecated user endpoints

BREAKING CHANGE: The /api/v1/users/legacy endpoint has been removed.
Use /api/v2/users instead."
```

**Use descriptive branch names with type prefixes.**  
Create clear branch names that indicate the purpose and scope of changes.  

*Why?* Makes branch purpose clear, improves collaboration, and enables automated workflows.

**Example:**
```bash
# ✅ Feature branches
feature/user-authentication
feature/payment-integration
feature/admin-dashboard

# ✅ Bug fixes
fix/user-profile-validation
fix/memory-leak-in-data-service
fix/responsive-layout-mobile

# ✅ Maintenance and improvements
refactor/user-service-architecture
chore/upgrade-dependencies
docs/api-documentation-update

# ✅ Experiments and research
experiment/new-caching-strategy
spike/graphql-migration-poc
research/performance-optimization
```

## Environment & Configuration

**Use UPPER_SNAKE_CASE for environment variables with descriptive prefixes.**  
Create organized, discoverable environment variable naming that groups related configuration.  

*Why?* Makes configuration discoverable, prevents naming conflicts, and follows Unix conventions.

**Example:**
```bash
# ✅ Database configuration
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=myapp_production
DATABASE_USER=myapp_user
DATABASE_PASSWORD=secure_password
DATABASE_MAX_CONNECTIONS=20

# ✅ API configuration
API_BASE_URL=https://api.example.com
API_TIMEOUT_MS=30000
API_RATE_LIMIT_ENABLED=true
API_RATE_LIMIT_MAX_REQUESTS=100

# ✅ Authentication
AUTH_JWT_SECRET=your-secret-key
AUTH_JWT_EXPIRES_IN=7d
AUTH_OAUTH_GOOGLE_CLIENT_ID=your-client-id
AUTH_OAUTH_GITHUB_CLIENT_SECRET=your-client-secret

# ✅ Feature flags
FEATURE_EXPERIMENTAL_UI_ENABLED=false
FEATURE_ADVANCED_ANALYTICS_ENABLED=true
FEATURE_BETA_PAYMENT_METHODS_ENABLED=false

# ✅ External services
REDIS_URL=redis://localhost:6379
SENDGRID_API_KEY=your-api-key
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
```

## Testing File Conventions

**Use descriptive test file naming with type suffixes.**  
Create clear test file organization that makes test types and coverage easily identifiable.  

*Why?* Makes test organization clear, enables targeted test execution, and improves test maintenance.

**Example:**
```
tests/
├── unit/
│   ├── services/
│   │   ├── user-service.test.ts
│   │   ├── payment-service.test.ts
│   │   └── notification-service.test.ts
│   ├── utils/
│   │   ├── date-helpers.test.ts
│   │   └── validation-rules.test.ts
│   └── composables/
│       ├── use-api.test.ts
│       └── use-form-validation.test.ts
├── integration/
│   ├── api/
│   │   ├── user-endpoints.integration.test.ts
│   │   └── payment-endpoints.integration.test.ts
│   └── database/
│       └── user-repository.integration.test.ts
├── e2e/
│   ├── user-registration.e2e.test.ts
│   ├── checkout-process.e2e.test.ts
│   └── admin-dashboard.e2e.test.ts
└── fixtures/
    ├── user-data.json
    ├── product-catalog.json
    └── api-responses.json
```

**Use descriptive test case names that read like specifications.**  
Write test names that clearly describe the expected behavior and can serve as documentation.  

*Why?* Makes test failures easy to understand, serves as living documentation, and improves test maintenance.

**Example:**
```typescript
describe('UserService', () => {
  describe('registerUser', () => {
    it('should create a new user with valid data', async () => {
      // Test implementation
    })
    
    it('should throw ValidationError when email is invalid', async () => {
      // Test implementation
    })
    
    it('should throw ConflictError when email already exists', async () => {
      // Test implementation
    })
    
    it('should send welcome email after successful registration', async () => {
      // Test implementation
    })
  })
  
  describe('updateUserProfile', () => {
    it('should update user profile with valid data', async () => {
      // Test implementation
    })
    
    it('should preserve unchanged fields when updating profile', async () => {
      // Test implementation
    })
    
    it('should throw NotFoundError when user does not exist', async () => {
      // Test implementation
    })
  })
})