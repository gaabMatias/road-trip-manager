# API Testing Guide

## Base URL
```
http://localhost:3000/api
```

## Quick Test Script

```bash
#!/bin/bash
BASE_URL="http://localhost:3000/api"

# Health check
curl -s $BASE_URL/health | jq '.'

# Register user
REGISTER_RESPONSE=$(curl -s -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","firstName":"Test","lastName":"User"}')

ACCESS_TOKEN=$(echo $REGISTER_RESPONSE | jq -r '.accessToken')

# Test authenticated endpoints
if [ "$ACCESS_TOKEN" != "null" ]; then
  # Get profile
  curl -s -X GET $BASE_URL/users/profile/me \
    -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'

  # Create trip
  curl -s -X POST $BASE_URL/trips \
    -H "Authorization: Bearer $ACCESS_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"title":"Test Trip","startDate":"2025-07-01T00:00:00Z","endDate":"2025-07-07T23:59:59Z"}' | jq '.'
fi
```

## Authentication Endpoints

### Register
```bash
curl -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","firstName":"John","lastName":"Doe"}'
```

### Login
```bash
curl -X POST $BASE_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

### Refresh Token
```bash
curl -X POST $BASE_URL/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"your_refresh_token"}'
```

## User Management

### Get Profile
```bash
curl -X GET $BASE_URL/users/profile/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Update Profile
```bash
curl -X PATCH $BASE_URL/users/USER_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Updated Name"}'
```

## Trip Management

### Create Trip
```bash
curl -X POST $BASE_URL/trips \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title":"European Trip",
    "startDate":"2025-07-01T00:00:00Z",
    "endDate":"2025-07-15T23:59:59Z",
    "destinations":[{
      "name":"Paris",
      "address":"Paris, France",
      "coordinates":{"lat":48.8566,"lng":2.3522}
    }]
  }'
```

### Get Trips
```bash
curl -X GET $BASE_URL/trips \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Trip by ID
```bash
curl -X GET $BASE_URL/trips/TRIP_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Benchmark Endpoints

### Get Metrics
```bash
curl -X GET $BASE_URL/benchmark/metrics
```

### Performance Stats
```bash
curl -X GET $BASE_URL/benchmark/performance/stats
```

### Take Snapshot
```bash
curl -X POST $BASE_URL/benchmark/snapshot
```

## Translation Endpoints

### Get Languages
```bash
curl -X GET $BASE_URL/translation/languages
```

### Translate Text
```bash
curl -X GET "$BASE_URL/translation/translate?key=welcome.message&language=pt"
```

### Set User Language
```bash
curl -X POST $BASE_URL/translation/user-language \
  -H "Content-Type: application/json" \
  -d '{"userId":"USER_ID","language":"pt","region":"BR"}'
```

## Health Checks

### Health Status
```bash
curl -X GET $BASE_URL/health
```

### Readiness
```bash
curl -X GET $BASE_URL/health/ready
```

### Liveness
```bash
curl -X GET $BASE_URL/health/live
```

## Error Responses

### Common Status Codes
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

### Example Error Response
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "timestamp": "2025-09-08T19:50:52.000Z",
  "path": "/api/auth/register"
}
```

## Testing Tips

1. **Authentication**: Most endpoints require JWT token in `Authorization: Bearer TOKEN` header
2. **Content-Type**: Include `Content-Type: application/json` for POST/PATCH requests
3. **Base URL**: API is prefixed with `/api`
4. **Swagger**: Interactive docs at `http://localhost:3000/api/docs`
5. **Environment**: Ensure MongoDB is running and app started with `npm run start:dev`

## Performance Testing

### Load Test with Apache Bench
```bash
# Test health endpoint
ab -n 1000 -c 10 http://localhost:3000/api/health

# Test authenticated endpoint
ab -n 100 -c 5 -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/trips
```

### Monitor Performance
```bash
# Check benchmark metrics
curl -s http://localhost:3000/api/benchmark/metrics | jq '.'

# View performance logs
tail -f logs/combined.log | grep "Duration:"
```
