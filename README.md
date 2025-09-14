# Road Trip Manager

A comprehensive trip planning and management application built with NestJS, TypeScript, and MongoDB.

## 🚀 Quick Start

```bash
# Clone and setup
git clone <repository-url>
cd road-trip-manager
npm install

# Start database
docker-compose up -d

# Setup environment
cp env.development .env

# Start application
npm run start:dev
```

**Access**: http://localhost:3000 | **API Docs**: http://localhost:3000/api/docs

## 🛠 Tech Stack

- **Framework**: NestJS + TypeScript
- **Database**: MongoDB + Mongoose
- **Auth**: JWT + Passport
- **Validation**: Class Validator
- **Docs**: Swagger/OpenAPI
- **Testing**: Jest (95% coverage)
- **Monitoring**: Benchmark + Translation modules

## 📁 Architecture

```
src/
├── config/              # Configuration
├── modules/            # Feature modules
│   ├── health/         # Health checks
│   ├── auth/           # Authentication
│   ├── users/          # User management
│   ├── trips/          # Trip management
│   ├── benchmark/      # Performance monitoring
│   └── translation/    # i18n system
├── middleware/         # Express middleware
├── guards/            # Auth guards
└── filters/           # Exception filters
```

## 🎯 Core Features

- **User Management**: Registration, auth, profiles
- **Trip Planning**: Create, manage, organize trips
- **Performance Monitoring**: Automatic benchmark tracking
- **Internationalization**: Multi-language support
- **Health Monitoring**: Real-time application metrics
- **API Documentation**: Auto-generated Swagger docs

## 📊 Monitoring & Performance

### Automatic Benchmark Tracking
- **Middleware**: Tracks all HTTP requests automatically
- **Metrics**: Response time, memory usage, CPU usage
- **Logs**: Structured logging with performance insights
- **Prometheus**: Metrics endpoint at `/benchmark/metrics`

### Translation System
- **Multi-language**: 10+ languages supported
- **Auto-detection**: From headers, params, or user preferences
- **Real-time**: Dynamic translation of responses
- **Management**: CRUD operations for translations

## 🧪 Testing

```bash
# Run all tests
npm test

# Coverage report
npm run test:cov

# E2E tests
npm run test:e2e
```

## 🐳 Docker

```bash
# Start MongoDB + Mongo Express
docker-compose up -d

# Stop services
docker-compose down
```

**MongoDB**: `mongodb://admin:password123@localhost:27017/roadtrip_manager`  
**Mongo Express**: http://localhost:8081

## 📚 Documentation

- [Development Guidelines](./docs/DEVELOPMENT.md)
- [API Testing](./docs/API_TESTS.md)
- [Docker Setup](./docs/DOCKER.md)
- [Benchmark Module](./docs/BENCHMARK.md)
- [Translation Module](./docs/TRANSLATION.md)

## 🔧 Development

```bash
# Code quality
npm run lint
npm run format

# Build
npm run build

# Production
npm run start:prod
```

## 🏗 Architecture Principles

- **Clean Architecture**: SOLID principles
- **Repository Pattern**: Data access abstraction
- **Service Layer**: Business logic separation
- **DTO Pattern**: Validation and transformation
- **Dependency Injection**: Loose coupling

## 🔐 Security

- JWT authentication
- Password hashing (bcrypt)
- Input validation
- CORS configuration
- Security headers (Helmet)

## 📈 Performance

- Connection pooling
- Compression middleware
- Memory monitoring
- Response time tracking
- Automatic performance benchmarks

## 🤝 Contributing

1. Follow [development guidelines](./docs/DEVELOPMENT.md)
2. Maintain 95% test coverage
3. Use conventional commits
4. Update documentation

## 📝 License

MIT License