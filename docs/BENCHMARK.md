# Benchmark Module

Automatic performance monitoring system that tracks all routes and methods for response time, memory usage, and CPU consumption.

## Features

- **Automatic Tracking**: Applied to all routes via global middleware
- **Comprehensive Metrics**: HTTP requests, memory usage, CPU usage, method execution
- **Smart Logging**: Different log levels based on performance thresholds
- **Prometheus Integration**: Metrics endpoint for monitoring
- **Decorators**: Granular control for specific methods

## Quick Usage

### Automatic (Already Configured)
The middleware is automatically applied to all routes. No setup required.

### Decorators for Specific Methods
```typescript
import { TrackHttpRequest, TrackDatabaseQuery } from '../modules/benchmark/decorators/performance.decorator';

@Controller('users')
export class UsersController {
  
  @Get()
  @TrackHttpRequest({
    name: 'get_users',
    thresholds: { warning: 500, error: 2000 }
  })
  async findAll() {
    return this.usersService.findAll();
  }
}

@Injectable()
export class UsersService {
  
  @TrackDatabaseQuery({
    name: 'find_all_users',
    thresholds: { warning: 100, error: 500 }
  })
  async findAll() {
    return this.userModel.find();
  }
}
```

## Metrics Collected

### HTTP Request Metrics
- Response time (total duration)
- Status code
- Memory consumption during request
- CPU time used
- Request metadata (User-Agent, IP, etc.)

### Method Performance Metrics
- Execution time
- Memory usage
- Data size of response
- Error capture with stack traces

### System Metrics
- Memory usage (heap, RSS, external)
- CPU usage (user time, system time)
- Process metrics (PID, version, platform)
- Event loop metrics (lag, utilization)

## Logging System

### Log Levels
- **ERROR**: Status >= 500, duration > 5s, or errors
- **WARN**: Status >= 400, duration > 1s, or memory > 10MB
- **DEBUG**: Duration < 10ms (very fast operations)
- **LOG**: Normal operations

### Log Format
```
[req_1234567890_abc123] GET /api/users - 200 | Duration: 45.23ms | Memory: 2.15MB | CPU: 12.34ms
[req_1234567890_def456] UsersService.findAll - success | Duration: 156.78ms | Memory: 1.23MB
```

## Available Decorators

```typescript
@Performance()                    // Custom benchmark
@TrackHttpRequest()              // HTTP endpoints
@TrackDatabaseQuery()            // Database operations
@TrackExternalApi()              // External API calls
@TrackCacheOperation()           // Cache operations
@TrackMemoryUsage()              // Memory-intensive operations
```

## Configuration

### Environment Variables
```env
BENCHMARK_ENABLED=true
BENCHMARK_SNAPSHOT_INTERVAL=60000  # 1 minute
BENCHMARK_METRICS_RETENTION_DAYS=30
BENCHMARK_PROMETHEUS_ENABLED=true
BENCHMARK_PROMETHEUS_PORT=9090
```

### Thresholds
```typescript
@TrackHttpRequest({
  thresholds: {
    warning: 2000,  // 2 seconds
    error: 10000    // 10 seconds
  }
})
```

## Monitoring Endpoints

### Prometheus Metrics
- **URL**: `http://localhost:9090/metrics`
- **Format**: Prometheus metrics format

### API Endpoints
- **GET** `/benchmark/metrics`: List recent metrics
- **GET** `/benchmark/snapshots`: Performance snapshots
- **GET** `/benchmark/stats`: Performance statistics

## Performance Impact

- **Overhead**: Minimal (~1-2ms per request)
- **Async Recording**: Metrics recorded asynchronously
- **Optimized Logs**: Structured logging without performance impact
- **Configurable Snapshots**: Adjustable collection intervals

## Use Cases

### 1. Performance Monitoring
- Identify slow endpoints
- Detect memory leaks
- Monitor CPU usage

### 2. Alerting
- Configure alerts based on thresholds
- Monitor performance degradation
- Detect anomalies

### 3. Optimization
- Identify bottlenecks
- Compare before/after performance
- Adjust thresholds based on real data

### 4. Debugging
- Track specific operation performance
- Correlate errors with metrics
- Analyze impact of code changes

## Troubleshooting

### Logs Not Appearing
- Verify `BENCHMARK_ENABLED=true`
- Check Winston logging configuration

### Metrics Not Saved
- Verify MongoDB connection
- Confirm BenchmarkService injection

### Performance Issues
- Check if too many decorators applied
- Consider disabling logs in production
- Adjust snapshot intervals

## Examples

### Basic HTTP Endpoint
```typescript
@Get('profile')
@TrackHttpRequest({
  name: 'get_profile',
  description: 'User profile endpoint',
  thresholds: { warning: 200, error: 1000 }
})
async getProfile() {
  return this.profileService.getProfile();
}
```

### Database Operation
```typescript
@TrackDatabaseQuery({
  name: 'find_user_by_email',
  thresholds: { warning: 50, error: 200 }
})
async findByEmail(email: string) {
  return this.userModel.findOne({ email });
}
```

### External API Call
```typescript
@TrackExternalApi({
  name: 'validate_payment',
  thresholds: { warning: 2000, error: 10000 }
})
async validatePayment(paymentData: any) {
  return this.paymentApi.validate(paymentData);
}
```
