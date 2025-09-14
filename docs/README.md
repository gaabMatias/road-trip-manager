# Documentation Index

This directory contains all documentation for the Road Trip Manager project.

## 📚 Documentation Files

### Core Documentation
- **[Development Guidelines](./DEVELOPMENT.md)** - Coding standards, architecture principles, and best practices
- **[API Testing Guide](./API_TESTS.md)** - Complete API testing with curl commands and examples
- **[Docker Setup](./DOCKER.md)** - MongoDB setup and Docker configuration

### Module Documentation
- **[Benchmark Module](./BENCHMARK.md)** - Performance monitoring and automatic tracking
- **[Benchmark Module Details](./BENCHMARK_MODULE.md)** - Detailed technical documentation
- **[Translation Module](./TRANSLATION.md)** - Internationalization system overview
- **[Translation Module Details](./TRANSLATION_MODULE.md)** - Detailed technical documentation

## 🚀 Quick Start

1. **Setup**: Follow [Docker Setup](./DOCKER.md) for database configuration
2. **Development**: Read [Development Guidelines](./DEVELOPMENT.md) for coding standards
3. **Testing**: Use [API Testing Guide](./API_TESTS.md) for endpoint testing
4. **Monitoring**: Check [Benchmark Module](./BENCHMARK.md) for performance tracking
5. **i18n**: Review [Translation Module](./TRANSLATION.md) for multi-language support

## 📖 Documentation Structure

```
docs/
├── README.md              # This file - documentation index
├── DEVELOPMENT.md         # Development guidelines and best practices
├── API_TESTS.md          # API testing guide with examples
├── DOCKER.md             # Docker and database setup
├── BENCHMARK.md          # Benchmark module overview
├── BENCHMARK_MODULE.md   # Detailed benchmark technical docs
├── TRANSLATION.md        # Translation module overview
└── TRANSLATION_MODULE.md # Detailed translation technical docs
```

## 🔍 Finding Information

### For Developers
- **Getting Started**: [Development Guidelines](./DEVELOPMENT.md)
- **Code Quality**: [Development Guidelines](./DEVELOPMENT.md#code-quality-tools)
- **Testing**: [Development Guidelines](./DEVELOPMENT.md#testing-95-coverage-required)
- **Architecture**: [Development Guidelines](./DEVELOPMENT.md#code-structure)

### For DevOps
- **Setup**: [Docker Setup](./DOCKER.md)
- **Monitoring**: [Benchmark Module](./BENCHMARK.md)
- **Health Checks**: [API Testing Guide](./API_TESTS.md#health-checks)

### For API Users
- **Testing**: [API Testing Guide](./API_TESTS.md)
- **Authentication**: [API Testing Guide](./API_TESTS.md#authentication-endpoints)
- **Endpoints**: [API Testing Guide](./API_TESTS.md#api-endpoints)

### For Feature Development
- **Performance**: [Benchmark Module](./BENCHMARK.md)
- **Internationalization**: [Translation Module](./TRANSLATION.md)
- **Best Practices**: [Development Guidelines](./DEVELOPMENT.md#best-practices)

## 📝 Contributing to Documentation

When updating documentation:

1. **Keep it concise** - Focus on essential information
2. **Use examples** - Provide practical code examples
3. **Update index** - Keep this README.md current
4. **Test examples** - Ensure all code examples work
5. **Cross-reference** - Link related documentation sections

## 🔗 External Links

- **Main Repository**: [README.md](../README.md)
- **Swagger Documentation**: http://localhost:3000/api/docs (when running)
- **Mongo Express**: http://localhost:8081 (when Docker is running)
- **Prometheus Metrics**: http://localhost:9090/metrics (when benchmark is enabled)

## 📞 Support

For questions about the documentation:
1. Check the relevant documentation file first
2. Look at the examples in [API Testing Guide](./API_TESTS.md)
3. Review [Development Guidelines](./DEVELOPMENT.md) for best practices
4. Create an issue in the repository if documentation is unclear or missing
