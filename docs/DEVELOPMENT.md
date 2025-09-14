# Development Guidelines

## Core Principles

### SOLID Principles
- **SRP**: Single responsibility per class/function
- **OCP**: Open for extension, closed for modification
- **LSP**: Derived classes substitutable for base classes
- **ISP**: Focused, specific interfaces
- **DIP**: Depend on abstractions, not concretions

### Clean Code
- **Meaningful names**: `currentDate` not `d`
- **Small functions**: Max 20 lines, 3 parameters
- **Self-documenting**: Comments for "why", not "what"
- **Error handling**: Proper try-catch with logging

## Code Structure

```
src/
├── config/           # Configuration files
├── modules/          # Feature modules
├── middleware/       # Express middleware
├── guards/          # Auth guards
├── filters/         # Exception filters
├── dto/             # Data Transfer Objects
├── interfaces/      # Type definitions
└── utils/           # Utility functions
```

## TypeScript Guidelines

### Strict Configuration
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noImplicitReturns": true
  }
}
```

### Type Safety
```typescript
// Interfaces for object shapes
interface User {
  id: string;
  email: string;
  name: string;
}

// Enums for constants
enum UserRole {
  ADMIN = 'admin',
  USER = 'user'
}

// Generics for reusable code
interface Repository<T> {
  findById(id: string): Promise<T | null>;
}
```

## Testing (95% Coverage Required)

### Test Structure (AAA Pattern)
```typescript
describe('UserService', () => {
  it('should create user successfully', async () => {
    // Arrange
    const userData = { email: 'test@example.com' };
    jest.spyOn(repository, 'create').mockResolvedValue(mockUser);

    // Act
    const result = await userService.createUser(userData);

    // Assert
    expect(result).toEqual(mockUser);
  });
});
```

### Test Categories
- **Unit Tests**: Individual methods in isolation
- **Integration Tests**: API endpoints with real database
- **E2E Tests**: Complete user journeys

## Logging

### Structured Logging
```typescript
logger.info('User created', { 
  userId: user.id, 
  email: user.email 
});

logger.error('Database error', { 
  error: error.message, 
  stack: error.stack 
});
```

### Log Levels
- **ERROR**: System errors, exceptions
- **WARN**: Potential issues, deprecated usage
- **INFO**: General information, business events
- **DEBUG**: Detailed debugging information

## Database Guidelines

### MongoDB Best Practices
```typescript
// Proper indexing
await collection.createIndex({ email: 1 }, { unique: true });

// Transactions for multi-document operations
const session = client.startSession();
await session.withTransaction(async () => {
  await userCollection.insertOne(user, { session });
  await profileCollection.insertOne(profile, { session });
});
```

### Data Validation
```typescript
const userSchema = Joi.object({
  email: Joi.string().email().required(),
  name: Joi.string().min(2).max(50).required()
});
```

## Code Quality Tools

### ESLint + Prettier
```json
{
  "extends": ["@typescript-eslint/recommended", "prettier"],
  "rules": {
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/no-explicit-any": "error",
    "prefer-const": "error"
  }
}
```

### Pre-commit Hooks
```json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged",
      "pre-push": "npm run test:coverage"
    }
  }
}
```

## Performance Guidelines

- Use proper indexing
- Implement connection pooling
- Use streams for large data
- Implement caching for frequent data
- Use pagination for large datasets

## Security Guidelines

- Validate all inputs using Joi
- Use JWT tokens with proper expiration
- Use bcrypt for password hashing
- Never commit secrets to version control
- Use environment-specific configurations

## Git Workflow

### Branch Naming
- `feature/user-authentication`
- `bugfix/payment-validation`
- `hotfix/security-patch`

### Commit Messages
```
feat: add user registration endpoint
fix: resolve payment processing bug
docs: update API documentation
test: add unit tests for user service
```

## Code Review Checklist

- [ ] Follows SOLID principles
- [ ] Functions are small and focused
- [ ] Proper error handling
- [ ] Tests cover new functionality
- [ ] No code duplication
- [ ] Proper logging implemented
- [ ] Security considerations addressed
- [ ] Performance implications considered
- [ ] Documentation updated
