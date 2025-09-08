# Development Guidelines

## Project Overview

This is a Node.js TypeScript project for a Road Trip Manager application using MongoDB as the database. The project follows industry best practices for maintainable, scalable, and robust software development.

## Technology Stack

- **Runtime**: Node.js (LTS version)
- **Language**: TypeScript
- **Database**: MongoDB
- **Code Quality**: ESLint + Prettier
- **Testing**: Jest with 95% coverage requirement
- **Logging**: Structured logging with Winston
- **Monitoring**: Metrics collection and monitoring

## Core Principles

### SOLID Principles

1. **Single Responsibility Principle (SRP)**
   - Each class/function should have only one reason to change
   - Separate concerns into different modules
   - Example: `UserService` handles only user operations, `EmailService` handles only email operations

2. **Open/Closed Principle (OCP)**
   - Open for extension, closed for modification
   - Use interfaces and abstract classes
   - Example: Payment processors should be extensible without modifying existing code

3. **Liskov Substitution Principle (LSP)**
   - Derived classes must be substitutable for their base classes
   - Maintain behavioral contracts
   - Example: Any implementation of `PaymentProcessor` should work seamlessly

4. **Interface Segregation Principle (ISP)**
   - Clients should not depend on interfaces they don't use
   - Create focused, specific interfaces
   - Example: `ReadableRepository` and `WritableRepository` instead of one large `Repository`

5. **Dependency Inversion Principle (DIP)**
   - Depend on abstractions, not concretions
   - Use dependency injection
   - Example: Services should depend on `IUserRepository` interface, not concrete `MongoUserRepository`

### Clean Code Principles

1. **Meaningful Names**
   ```typescript
   // Bad
   const d = new Date();
   const u = getUser();
   
   // Good
   const currentDate = new Date();
   const activeUser = getUser();
   ```

2. **Small Functions**
   - Functions should do one thing and do it well
   - Maximum 20 lines per function
   - Maximum 3 parameters per function

3. **Comments**
   - Code should be self-documenting
   - Use comments only for "why", not "what"
   - JSDoc for public APIs

4. **Error Handling**
   ```typescript
   // Good error handling
   try {
     const result = await userService.createUser(userData);
     logger.info('User created successfully', { userId: result.id });
     return result;
   } catch (error) {
     logger.error('Failed to create user', { error: error.message, userData });
     throw new UserCreationError('Unable to create user', error);
   }
   ```

### DRY (Don't Repeat Yourself)

1. **Extract Common Logic**
   - Create utility functions for repeated code
   - Use base classes for common functionality
   - Implement shared middleware

2. **Configuration Management**
   ```typescript
   // Centralized configuration
   export const config = {
     database: {
       url: process.env.MONGODB_URL,
       options: { useNewUrlParser: true }
     },
     server: {
       port: parseInt(process.env.PORT || '3000'),
       host: process.env.HOST || 'localhost'
     }
   };
   ```

### YAGNI (You Aren't Gonna Need It)

1. **Implement Only What's Needed**
   - Avoid over-engineering
   - Don't create abstractions until you have at least 3 use cases
   - Focus on current requirements

2. **Progressive Enhancement**
   - Start simple, add complexity when needed
   - Refactor when patterns emerge

## Object-Oriented Design Patterns

### 1. Repository Pattern
```typescript
interface IUserRepository {
  findById(id: string): Promise<User | null>;
  create(user: CreateUserDto): Promise<User>;
  update(id: string, user: UpdateUserDto): Promise<User>;
  delete(id: string): Promise<void>;
}

class MongoUserRepository implements IUserRepository {
  // Implementation
}
```

### 2. Service Layer Pattern
```typescript
class UserService {
  constructor(
    private userRepository: IUserRepository,
    private logger: ILogger
  ) {}

  async createUser(userData: CreateUserDto): Promise<User> {
    // Business logic here
  }
}
```

### 3. Factory Pattern
```typescript
class PaymentProcessorFactory {
  static create(type: PaymentType): IPaymentProcessor {
    switch (type) {
      case PaymentType.CREDIT_CARD:
        return new CreditCardProcessor();
      case PaymentType.PAYPAL:
        return new PayPalProcessor();
      default:
        throw new Error(`Unsupported payment type: ${type}`);
    }
  }
}
```

### 4. Observer Pattern
```typescript
interface IEventListener {
  handle(event: DomainEvent): Promise<void>;
}

class UserCreatedListener implements IEventListener {
  async handle(event: UserCreatedEvent): Promise<void> {
    // Send welcome email
  }
}
```

### 5. Strategy Pattern
```typescript
interface IValidationStrategy {
  validate(data: any): ValidationResult;
}

class EmailValidationStrategy implements IValidationStrategy {
  validate(data: any): ValidationResult {
    // Email validation logic
  }
}
```

## Code Structure

```
src/
├── config/           # Configuration files
├── controllers/      # HTTP request handlers
├── services/         # Business logic
├── repositories/     # Data access layer
├── models/          # Database models
├── dto/             # Data Transfer Objects
├── interfaces/      # Type definitions
├── middleware/      # Express middleware
├── utils/           # Utility functions
├── validators/      # Input validation
├── errors/          # Custom error classes
├── events/          # Domain events
├── tests/           # Test files
└── types/           # TypeScript type definitions
```

## TypeScript Guidelines

### 1. Strict Configuration
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true
  }
}
```

### 2. Type Safety
```typescript
// Use interfaces for object shapes
interface User {
  id: string;
  email: string;
  name: string;
  created_at: Date;
}

// Use enums for constants
enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  MODERATOR = 'moderator'
}

// Use generics for reusable code
interface Repository<T> {
  findById(id: string): Promise<T | null>;
  create(entity: Omit<T, 'id'>): Promise<T>;
}
```

### 3. Error Handling
```typescript
class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public isOperational: boolean = true
  ) {
    super(message);
    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}
```

## Testing Guidelines

### 1. Test Structure (AAA Pattern)
```typescript
describe('UserService', () => {
  describe('createUser', () => {
    it('should create a user successfully', async () => {
      // Arrange
      const userData = { email: 'test@example.com', name: 'Test User' };
      const mockUser = { id: '1', ...userData, created_at: new Date() };
      jest.spyOn(userRepository, 'create').mockResolvedValue(mockUser);

      // Act
      const result = await userService.createUser(userData);

      // Assert
      expect(result).toEqual(mockUser);
      expect(userRepository.create).toHaveBeenCalledWith(userData);
    });
  });
});
```

### 2. Test Coverage Requirements
- **Minimum 95% code coverage**
- **100% coverage for critical business logic**
- **Unit tests for all services and utilities**
- **Integration tests for API endpoints**
- **E2E tests for critical user flows**

### 3. Test Categories
```typescript
// Unit Tests
describe('UserService (Unit)', () => {
  // Test individual methods in isolation
});

// Integration Tests
describe('User API (Integration)', () => {
  // Test API endpoints with real database
});

// E2E Tests
describe('User Registration Flow (E2E)', () => {
  // Test complete user journey
});
```

## Logging Guidelines

### 1. Structured Logging
```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Usage
logger.info('User created', { userId: user.id, email: user.email });
logger.error('Database connection failed', { error: error.message, stack: error.stack });
```

### 2. Log Levels
- **ERROR**: System errors, exceptions, failures
- **WARN**: Potential issues, deprecated usage
- **INFO**: General information, business events
- **DEBUG**: Detailed debugging information
- **TRACE**: Very detailed execution flow

### 3. Log Context
```typescript
// Always include relevant context
logger.info('Payment processed', {
  userId: user.id,
  paymentId: payment.id,
  amount: payment.amount,
  currency: payment.currency,
  method: payment.method
});
```

## Metrics and Monitoring

### 1. Application Metrics
```typescript
import prometheus from 'prom-client';

const httpRequestDuration = new prometheus.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code']
});

const activeConnections = new prometheus.Gauge({
  name: 'active_connections',
  help: 'Number of active connections'
});
```

### 2. Business Metrics
```typescript
const userRegistrations = new prometheus.Counter({
  name: 'user_registrations_total',
  help: 'Total number of user registrations',
  labelNames: ['source']
});

const paymentAmount = new prometheus.Histogram({
  name: 'payment_amount',
  help: 'Payment amounts',
  buckets: [10, 50, 100, 500, 1000, 5000]
});
```

### 3. Health Checks
```typescript
app.get('/health', async (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    database: await checkDatabaseConnection(),
    externalServices: await checkExternalServices()
  };
  
  res.status(health.database ? 200 : 503).json(health);
});
```

## Database Guidelines

### 1. MongoDB Best Practices
```typescript
// Use proper indexing
await userCollection.createIndex({ email: 1 }, { unique: true });
await userCollection.createIndex({ created_at: -1 });

// Use transactions for multi-document operations
const session = client.startSession();
try {
  await session.withTransaction(async () => {
    await userCollection.insertOne(user, { session });
    await profileCollection.insertOne(profile, { session });
  });
} finally {
  await session.endSession();
}
```

### 2. Data Validation
```typescript
// Use Joi for validation
const userSchema = Joi.object({
  email: Joi.string().email().required(),
  name: Joi.string().min(2).max(50).required(),
  age: Joi.number().integer().min(0).max(120).optional()
});
```

## Code Quality Tools

### 1. ESLint Configuration
```json
{
  "extends": [
    "@typescript-eslint/recommended",
    "prettier"
  ],
  "rules": {
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/explicit-function-return-type": "warn",
    "@typescript-eslint/no-explicit-any": "error",
    "prefer-const": "error",
    "no-var": "error"
  }
}
```

### 2. Prettier Configuration
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false
}
```

### 3. Pre-commit Hooks
```json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged",
      "pre-push": "npm run test:coverage"
    }
  },
  "lint-staged": {
    "*.{ts,js}": ["eslint --fix", "prettier --write"],
    "*.{json,md}": ["prettier --write"]
  }
}
```

## Performance Guidelines

### 1. Database Optimization
- Use proper indexing
- Implement connection pooling
- Use aggregation pipelines for complex queries
- Implement caching for frequently accessed data

### 2. Memory Management
- Avoid memory leaks in event listeners
- Use streams for large data processing
- Implement proper cleanup in services

### 3. API Performance
- Implement rate limiting
- Use compression middleware
- Implement proper caching headers
- Use pagination for large datasets

## Security Guidelines

### 1. Input Validation
- Validate all inputs using Joi or similar
- Sanitize user inputs
- Use parameterized queries

### 2. Authentication & Authorization
- Use JWT tokens with proper expiration
- Implement role-based access control
- Use bcrypt for password hashing

### 3. Environment Variables
- Never commit secrets to version control
- Use environment-specific configurations
- Implement proper secret management

## Deployment Guidelines

### 1. Environment Configuration
```typescript
const environments = {
  development: {
    database: 'mongodb://localhost:27017/roadtrip-dev',
    logLevel: 'debug'
  },
  production: {
    database: process.env.MONGODB_URL,
    logLevel: 'info'
  }
};
```

### 2. Docker Configuration
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## Git Workflow

### 1. Branch Naming
- `feature/user-authentication`
- `bugfix/payment-validation`
- `hotfix/security-patch`
- `refactor/database-layer`

### 2. Commit Messages
```
feat: add user registration endpoint
fix: resolve payment processing bug
docs: update API documentation
test: add unit tests for user service
refactor: extract payment validation logic
```

### 3. Pull Request Guidelines
- Include description of changes
- Reference related issues
- Ensure all tests pass
- Request code review from team members
- Update documentation if needed

## Code Review Checklist

- [ ] Code follows SOLID principles
- [ ] Functions are small and focused
- [ ] Proper error handling implemented
- [ ] Tests cover new functionality
- [ ] No code duplication
- [ ] Proper logging implemented
- [ ] Security considerations addressed
- [ ] Performance implications considered
- [ ] Documentation updated
- [ ] TypeScript types are properly defined

## Continuous Integration

### 1. Build Pipeline
1. Install dependencies
2. Run linting
3. Run type checking
4. Run unit tests
5. Run integration tests
6. Generate coverage report
7. Build application
8. Deploy to staging

### 2. Quality Gates
- 95% test coverage minimum
- No linting errors
- No TypeScript errors
- All tests passing
- Security scan passed

## Conclusion

These guidelines ensure that our codebase remains maintainable, scalable, and robust. All team members should follow these principles consistently. Regular code reviews and retrospectives will help maintain these standards and improve them over time.

Remember: **Code is written once but read many times**. Write code that your future self and teammates will thank you for.
