# MongoDB & Mongoose Standards

## Database Design & Schema Patterns

**Use the ESR (Equality, Sort, Range) indexing strategy.**  
Create compound indexes with equality fields first, sort fields second, and range fields last.  

*Why?* Optimizes query performance by allowing MongoDB to use indexes most efficiently.

**Example:**
```javascript
// Create compound index following ESR pattern
await collection.createIndex({
  status: 1,        // Equality
  userId: 1,        // Equality  
  createdAt: -1,    // Sort
  amount: 1         // Range
});

// Query that uses the index efficiently
const query = {
  status: 'active',
  userId: userId,
  createdAt: { $gte: startDate },
  amount: { $gte: 100 }
};
```

**Embed for 1-to-few relationships, reference for 1-to-many.**  
Choose embedding vs referencing based on relationship cardinality and access patterns.  

*Why?* Optimizes read performance and prevents document size limits while maintaining data consistency.

**Example:**
```javascript
// Embed addresses (1-to-few)
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  addresses: [{
    street: String,
    city: String,
    country: String
  }]
});

// Reference orders (1-to-many)
const userSchema = new mongoose.Schema({
  name: String,
  orders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Order' }]
});
```

**Implement the Extended Reference Pattern for frequently accessed data.**  
Denormalize commonly needed fields to avoid expensive joins.  

*Why?* Reduces query complexity and improves read performance for frequently accessed related data.

**Example:**
```javascript
const orderSchema = new mongoose.Schema({
  user: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: String,     // Denormalized for performance
    email: String     // Denormalized for performance
  },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    quantity: Number,
    price: Number     // Store calculated values
  }],
  totalAmount: Number // Computed pattern - avoid recalculation
});
```

## Performance Optimization

**Optimize aggregation pipelines with early filtering.**  
Place $match stages as early as possible to reduce the number of documents processed.  

*Why?* Significantly improves aggregation performance by filtering data before expensive operations.

**Example:**
```javascript
const optimizedPipeline = [
  // 1. Filter early to reduce document count
  { $match: { status: 'active', createdAt: { $gte: new Date('2024-01-01') } } },
  { $match: { category: 'electronics' } },
  
  // 2. Group after filtering
  { $group: { _id: '$category', total: { $sum: '$amount' } } },
  { $sort: { total: -1 } },
  
  // 3. Project at the end
  { $project: { category: '$_id', total: 1, _id: 0 } }
];
```

**Use streaming for large result sets.**  
Process large datasets with cursors to avoid memory exhaustion.  

*Why?* Prevents memory issues when handling large collections or aggregation results.

**Example:**
```javascript
// Stream aggregation results
const cursor = collection.aggregate(pipeline).cursor();
await cursor.eachAsync(async (doc) => {
  // Process each document without loading all into memory
  await processDocument(doc);
});

// Use allowDiskUse for complex aggregations
const result = await collection.aggregate(pipeline, {
  allowDiskUse: true,
  maxTimeMS: 30000
});
```

## Connection Management & Security

**Configure connection pools for production workloads.**  
Set appropriate pool sizes and timeouts for your application needs.  

*Why?* Optimizes resource usage and prevents connection exhaustion under load.

**Example:**
```javascript
const client = new MongoClient(process.env.MONGODB_URI, {
  maxPoolSize: 10,
  minPoolSize: 2,
  maxIdleTimeMS: 30000,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  compressors: ['zstd', 'zlib'],
  retryWrites: true,
  retryReads: true
});
```

**Implement proper authentication and encryption.**  
Use SCRAM-SHA-256 authentication with TLS encryption for secure connections.  

*Why?* Protects against unauthorized access and ensures data transmission security.

**Example:**
```javascript
const client = new MongoClient(uri, {
  authSource: 'admin',
  authMechanism: 'SCRAM-SHA-256',
  tls: true,
  tlsCAFile: '/path/to/ca.pem',
  tlsCertificateKeyFile: '/path/to/client.pem'
});
```

**Use Field-Level Encryption for sensitive data.**  
Encrypt sensitive fields like PII at the application level.  

*Why?* Provides additional security layer and helps with compliance requirements.

**Example:**
```javascript
const encryptedSchema = new mongoose.Schema({
  name: String,
  ssn: {
    type: String,
    encrypt: {
      algorithm: 'AEAD_AES_256_CBC_HMAC_SHA_512-Deterministic',
      keyId: dataKeyId
    }
  }
});
```

## Mongoose Best Practices

**Use Mongoose 8.x with proper error handling.**  
Migrate to Mongoose 8.x and handle breaking changes properly.  

*Why?* Provides performance improvements and security updates while maintaining compatibility.

**Example:**
```javascript
// Mongoose 8.x - use includeResultMetadata instead of rawResult
const result = await Model.findOneAndUpdate(
  query, 
  update, 
  { includeResultMetadata: true }
);

// Proper error handling
try {
  const user = await User.findById(id);
  if (!user) {
    throw new Error('User not found');
  }
} catch (error) {
  if (error.name === 'CastError') {
    throw new Error('Invalid user ID format');
  }
  throw error;
}
```

**Implement validation at the schema level.**  
Use Mongoose validators and custom validation for data integrity.  

*Why?* Ensures data consistency and provides clear error messages for invalid data.

**Example:**
```javascript
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    validate: {
      validator: function(v) {
        return /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(v);
      },
      message: 'Please enter a valid email'
    }
  },
  age: {
    type: Number,
    min: [0, 'Age must be positive'],
    max: [120, 'Age must be realistic']
  }
});
```

## Testing Strategies

**Use MongoDB Memory Server for testing.**  
Run tests against an in-memory MongoDB instance for speed and isolation.  

*Why?* Provides fast, isolated testing without requiring a running MongoDB instance.

**Example:**
```javascript
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

describe('User Service Integration Tests', () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    // Clean collections before each test
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany({});
    }
  });

  it('should create user with validation', async () => {
    const userData = {
      name: 'John Doe',
      email: 'john@example.com',
      age: 30
    };

    const user = await User.create(userData);
    expect(user.name).toBe(userData.name);
    expect(user.email).toBe(userData.email);
  });
});
```

## Monitoring & Performance

**Monitor query performance and index usage.**  
Track slow queries and unused indexes in production.  

*Why?* Identifies performance bottlenecks and optimization opportunities.

**Example:**
```javascript
// Monitor query performance
const monitorQuery = async (collection, pipeline) => {
  const start = Date.now();
  
  try {
    const result = await collection.aggregate(pipeline).explain('executionStats');
    const duration = Date.now() - start;
    
    // Check for performance issues
    if (result.stages.some(stage => stage.stage === 'COLLSCAN')) {
      console.warn('Collection scan detected in query');
    }
    
    if (duration > 5000) {
      console.error('Query exceeded 5 second threshold:', duration);
    }
    
    return result;
  } catch (error) {
    console.error('Query monitoring error:', error);
    throw error;
  }
};

// Collect connection metrics
const collectMetrics = async () => {
  const stats = await db.admin().serverStatus();
  return {
    connections: {
      current: stats.connections.current,
      available: stats.connections.available,
      totalCreated: stats.connections.totalCreated
    }
  };
};
```