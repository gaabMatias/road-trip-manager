# Road Trip Manager

A comprehensive trip planning and management application built with NestJS, TypeScript, and MongoDB.

## 🚀 Features

- **User Management**: Registration, authentication, and profile management
- **Trip Planning**: Create, manage, and organize road trips
- **Destination Management**: Add multiple destinations with detailed information
- **Activity Tracking**: Plan and track activities for each destination
- **Accommodation Planning**: Manage bookings and accommodations
- **Transportation**: Track transportation arrangements
- **Budget Management**: Monitor trip expenses and budgets
- **Real-time Health Monitoring**: Application health checks and metrics
- **Comprehensive Logging**: Structured logging with Winston
- **API Documentation**: Swagger/OpenAPI documentation

## 🛠 Technology Stack

- **Framework**: NestJS
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT with Passport
- **Validation**: Class Validator & Class Transformer
- **Documentation**: Swagger/OpenAPI
- **Logging**: Winston
- **Testing**: Jest (95% coverage requirement)
- **Code Quality**: ESLint, Prettier, Husky

## 📁 Project Structure

```
src/
├── config/              # Configuration files
├── controllers/         # HTTP request handlers
├── services/           # Business logic
├── repositories/       # Data access layer
├── models/            # Database models
├── dto/               # Data Transfer Objects
├── interfaces/        # Type definitions
├── middleware/        # Express middleware
├── utils/             # Utility functions
├── validators/        # Input validation
├── errors/            # Custom error classes
├── events/            # Domain events
├── types/             # TypeScript type definitions
├── filters/           # Exception filters
├── guards/            # Authentication guards
├── decorators/        # Custom decorators
├── pipes/             # Validation pipes
└── modules/           # Feature modules
    ├── health/        # Health check module
    ├── auth/          # Authentication module
    ├── users/         # User management module
    └── trips/         # Trip management module
```

## 🚀 Getting Started

### Prerequisites

- Node.js (LTS version)
- MongoDB
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd road-trip-manager
```

2. Install dependencies:
```bash
npm install
```

3. Set up MongoDB with Docker:
```bash
# Start MongoDB and Mongo Express
docker-compose up -d

# Check if services are running
docker-compose ps
```

4. Set up environment variables:
```bash
# For development
cp env.development .env

# For production
cp env.example .env
```

5. Start the application:
```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

### Docker Setup

For detailed Docker setup instructions, see [DOCKER_SETUP.md](./DOCKER_SETUP.md).

**Quick Docker Commands:**
```bash
# Start MongoDB
docker-compose up -d

# Stop MongoDB
docker-compose down

# View logs
docker-compose logs -f
```

## 📚 API Documentation

Once the application is running, you can access the Swagger documentation at:
- **Development**: http://localhost:3000/api/docs

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 🔧 Development

### Code Quality

```bash
# Linting
npm run lint

# Formatting
npm run format
```

### Pre-commit Hooks

The project uses Husky for pre-commit hooks to ensure code quality:
- ESLint checks
- Prettier formatting
- Test coverage validation

## 📊 Monitoring

### Health Checks

- **Health Status**: `GET /health`
- **Readiness**: `GET /health/ready`
- **Liveness**: `GET /health/live`

### Logging

The application uses structured logging with Winston:
- **Error logs**: `logs/error.log`
- **Combined logs**: `logs/combined.log`
- **Exceptions**: `logs/exceptions.log`
- **Rejections**: `logs/rejections.log`

## 🏗 Architecture

The project follows Clean Architecture principles with:

- **SOLID Principles**: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion
- **Repository Pattern**: Data access abstraction
- **Service Layer**: Business logic separation
- **DTO Pattern**: Data transfer object validation
- **Dependency Injection**: Loose coupling and testability

## 🔐 Security

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS configuration
- Helmet security headers
- Rate limiting (configurable)

## 📈 Performance

- Connection pooling for MongoDB
- Compression middleware
- Efficient query patterns
- Memory usage monitoring
- Response time tracking

## 🚀 Deployment

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start:prod"]
```

### Environment Variables

Ensure all required environment variables are set:
- Database connection
- JWT secrets
- CORS configuration
- Logging levels
- External service URLs

## 🤝 Contributing

1. Follow the development guidelines in `DEVELOPMENT_GUIDELINES.md`
2. Ensure 95% test coverage
3. Follow SOLID principles and clean code practices
4. Use conventional commit messages
5. Update documentation as needed

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please refer to the documentation or create an issue in the repository.
