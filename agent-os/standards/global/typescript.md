# TypeScript Development Standards

## Configuration & Compiler Setup

**Use strict mode with enhanced type safety options.**  
Enable all strict flags plus additional safety features for maximum type checking.  

*Why?* Catches potential runtime errors at compile time and ensures code reliability.

**Example:**
```json
{
  "compilerOptions": {
    "strict": true,
    "exactOptionalPropertyTypes": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noImplicitOverride": true,
    "useUnknownInCatchVariables": true
  }
}
```

**Configure modern module resolution for 2025.**  
Use bundler module resolution with ES2022 target for optimal performance.  

*Why?* Leverages modern JavaScript features and provides better bundler compatibility.

**Example:**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

**Enable performance optimizations.**  
Configure incremental compilation and build caching for faster builds.  

*Why?* Reduces compilation time significantly, especially in large codebases.

**Example:**
```json
{
  "compilerOptions": {
    "incremental": true,
    "tsBuildInfoFile": "./.tsbuildinfo",
    "skipLibCheck": true,
    "isolatedModules": true
  }
}
```

## Type System Best Practices

**Use advanced type patterns for better safety.**  
Leverage template literal types, conditional types, and mapped types for robust type definitions.  

*Why?* Provides compile-time guarantees and better IntelliSense for complex data structures.

**Example:**
```typescript
// Template Literal Types
type EventName<T extends string> = `on${Capitalize<T>}`;
type ClickEvent = EventName<'click'>; // "onClick"

// Conditional Types
type ApiResponse<T> = T extends string 
  ? { message: T } 
  : T extends number 
  ? { count: T } 
  : never;

// Mapped Types
type Optional<T> = {
  [K in keyof T]?: T[K];
};

// Satisfies operator for better inference
const config = {
  apiUrl: 'https://api.example.com',
  timeout: 5000,
  retries: 3
} satisfies Record<string, string | number>;
```

**Prefer unknown over any for type safety.**  
Use unknown type and implement proper type guards instead of any.  

*Why?* Maintains type safety while handling dynamic content, preventing runtime errors.

**Example:**
```typescript
// ✅ Use unknown with type guards
function parseJson(json: string): unknown {
  return JSON.parse(json);
}

function isUser(obj: unknown): obj is User {
  return typeof obj === 'object' && obj !== null && 'id' in obj;
}

// ✅ Use branded types for additional safety
type UserId = string & { readonly _brand: unique symbol };

function getUserById(id: UserId): Promise<User> {
  return fetch(`/api/users/${id}`).then(res => res.json());
}
```

## Module Management & Imports

**Use ES modules with .js extensions in imports.**  
Import TypeScript files using .js extensions for better Node.js compatibility.  

*Why?* Ensures compatibility with Node.js ESM and modern bundlers when TypeScript is transpiled.

**Example:**
```typescript
// ✅ Use .js extensions for relative imports
import { utils } from './utils.js';
import { UserService } from '../services/user-service.js';

// ✅ Import types separately
import type { User } from './types.js';
import { createUser } from './user-factory.js';
```

**Organize exports with clear boundaries.**  
Use named exports primarily and establish clear module boundaries.  

*Why?* Improves tree-shaking, makes dependencies explicit, and prevents circular dependencies.

**Example:**
```typescript
// ✅ Named exports (preferred)
export function calculateTotal(items: Item[]): number { }
export class UserManager { }
export type { User, UserRole };

// ✅ Barrel exports for public APIs
// index.ts
export { UserService } from './user-service.js';
export { ProductService } from './product-service.js';
export type { User, Product } from './types.js';
```

## Build Tool Integration

**Use Vite for optimal development experience.**  
Configure Vite with TypeScript for fast builds and excellent development server.  

*Why?* Provides fastest development server and build times with excellent TypeScript support.

**Example:**
```typescript
// vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  esbuild: {
    target: 'es2022'
  },
  build: {
    target: 'es2022',
    lib: {
      entry: 'src/index.ts',
      formats: ['es', 'cjs']
    }
  }
});
```

**Integrate SWC for production builds.**  
Use SWC for 20x faster compilation compared to tsc in production.  

*Why?* Dramatically reduces build times while maintaining full TypeScript compatibility.

**Example:**
```json
// .swcrc
{
  "jsc": {
    "parser": {
      "syntax": "typescript",
      "tsx": true,
      "decorators": true
    },
    "target": "es2022",
    "transform": {
      "react": {
        "runtime": "automatic"
      }
    }
  },
  "module": {
    "type": "es6"
  }
}
```

## Testing Integration

**Use Vitest for modern TypeScript testing.**  
Leverage Vitest's native TypeScript support and performance benefits.  

*Why?* Provides faster test execution and better TypeScript integration compared to Jest.

**Example:**
```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    typecheck: {
      tsconfig: './tsconfig.test.json'
    }
  }
});

// Example test with proper typing
import { describe, it, expect } from 'vitest';
import { calculateTotal } from './utils.js';

describe('calculateTotal', () => {
  it('should calculate sum correctly', () => {
    const items = [{ price: 10 }, { price: 20 }];
    expect(calculateTotal(items)).toBe(30);
  });
  
  it('should handle empty array', () => {
    expect(calculateTotal([])).toBe(0);
  });
});
```

**Enable type checking in tests.**  
Configure separate tsconfig for tests to enable different compilation targets.  

*Why?* Allows different TypeScript settings for tests while maintaining type safety.

**Example:**
```json
// tsconfig.test.json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "types": ["vitest/globals", "node"],
    "allowJs": true
  },
  "include": ["**/*.test.ts", "**/*.spec.ts"]
}
```

## Library Development

**Configure dual package publishing.**  
Support both ESM and CommonJS for maximum compatibility.  

*Why?* Ensures library works in all JavaScript environments and build systems.

**Example:**
```json
// package.json for libraries
{
  "name": "my-typescript-library",
  "type": "module",
  "main": "./dist/index.cjs",
  "module": "./dist/index.mjs",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.mjs",
      "require": "./dist/index.cjs"
    }
  },
  "files": ["dist"]
}
```

**Use tsup for library builds.**  
Leverage tsup for zero-config TypeScript library bundling.  

*Why?* Simplifies build configuration while generating optimized outputs for multiple formats.

**Example:**
```typescript
// tsup.config.ts
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  clean: true,
  outDir: 'dist',
  outExtension({ format }) {
    return {
      js: format === 'cjs' ? '.cjs' : '.mjs',
      dts: '.d.ts'
    };
  }
});
```

## Performance Optimization

**Avoid complex recursive types.**  
Use simpler type definitions to reduce compilation time and memory usage.  

*Why?* Complex recursive types can cause exponential compilation time and TypeScript performance issues.

**Example:**
```typescript
// ❌ Avoid complex recursive types
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// ✅ Use simpler alternatives
type PartialUser = Partial<Pick<User, 'name' | 'email'>>;

// ❌ Avoid large unions
type Status = 'loading' | 'success' | 'error' | /* ... 50+ more */;

// ✅ Use const assertions or enums
const Status = {
  Loading: 'loading',
  Success: 'success',
  Error: 'error'
} as const;

type StatusType = typeof Status[keyof typeof Status];
```

**Use project references for large codebases.**  
Implement TypeScript project references for modular compilation.  

*Why?* Enables incremental builds and better IDE performance in large monorepos.

**Example:**
```json
// tsconfig.json (root)
{
  "references": [
    { "path": "./packages/core" },
    { "path": "./packages/utils" },
    { "path": "./apps/web" }
  ],
  "files": []
}

// packages/core/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "composite": true,
    "outDir": "./dist"
  },
  "include": ["src/**/*"]
}
```

## Migration Strategies

**Implement gradual migration from JavaScript.**  
Use incremental approach with allowJs and checkJs for smooth transition.  

*Why?* Allows teams to migrate at their own pace without breaking existing functionality.

**Example:**
```json
// tsconfig.json for migration
{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": true,
    "noImplicitAny": false,
    "strict": false,
    "target": "ES2020",
    "module": "ESNext"
  },
  "include": ["src/**/*"]
}
```

**Convert JSDoc to TypeScript types.**  
Transform existing JSDoc annotations into proper TypeScript types.  

*Why?* Preserves existing type information while gaining TypeScript's compile-time checking.

**Example:**
```javascript
// Before: JavaScript with JSDoc
/**
 * @param {string} name
 * @param {number} age
 * @returns {Promise<User>}
 */
async function createUser(name, age) {
  return { name, age, id: generateId() };
}

// After: TypeScript
interface User {
  name: string;
  age: number;
  id: string;
}

async function createUser(name: string, age: number): Promise<User> {
  return { name, age, id: generateId() };
}
```

## Error Handling & Debugging

**Use discriminated unions for error handling.**  
Implement type-safe error handling with union types.  

*Why?* Provides compile-time guarantees for error handling and makes error cases explicit.

**Example:**
```typescript
type Result<T, E = Error> = 
  | { success: true; data: T }
  | { success: false; error: E };

async function fetchUser(id: string): Promise<Result<User, ApiError>> {
  try {
    const user = await api.getUser(id);
    return { success: true, data: user };
  } catch (error) {
    return { success: false, error: new ApiError('Failed to fetch user') };
  }
}

// Usage with type safety
const result = await fetchUser('123');
if (result.success) {
  console.log(result.data.name); // TypeScript knows this is User
} else {
  console.error(result.error.message); // TypeScript knows this is ApiError
}
```

**Configure source maps for debugging.**  
Enable source maps in development and production for better debugging experience.  

*Why?* Allows debugging TypeScript code directly instead of transpiled JavaScript.

**Example:**
```json
{
  "compilerOptions": {
    "sourceMap": true,
    "declarationMap": true,
    "inlineSourceMap": false,
    "inlineSources": false
  }
}
```