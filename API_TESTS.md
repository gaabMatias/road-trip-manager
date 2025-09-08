# Road Trip Manager API - Curl Commands

This document contains curl commands to test all available API endpoints.

## Base URL
```
http://localhost:3000/api
```

## Authentication Flow

### 1. Register a new user
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### 2. Login user
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "password123"
  }'
```

**Response will include:**
```json
{
  "user": {
    "id": "user_id",
    "email": "john.doe@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "user",
    "isActive": true,
    "isEmailVerified": false
  },
  "accessToken": "jwt_access_token",
  "refreshToken": "jwt_refresh_token"
}
```

### 3. Refresh access token
```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "your_refresh_token_here"
  }'
```

### 4. Logout user
```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 5. Verify email
```bash
curl -X POST http://localhost:3000/api/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{
    "token": "verification_token_here"
  }'
```

### 6. Forgot password
```bash
curl -X POST http://localhost:3000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com"
  }'
```

### 7. Reset password
```bash
curl -X POST http://localhost:3000/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token": "reset_token_here",
    "newPassword": "new_password123"
  }'
```

## Health Check Endpoints

### 1. Health status
```bash
curl -X GET http://localhost:3000/api/health
```

### 2. Readiness check
```bash
curl -X GET http://localhost:3000/api/health/ready
```

### 3. Liveness check
```bash
curl -X GET http://localhost:3000/api/health/live
```

## User Management (Requires Authentication)

**Note:** Replace `YOUR_ACCESS_TOKEN` with the actual JWT token from login.

### 1. Create a new user (Admin only)
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane.doe@example.com",
    "password": "password123",
    "firstName": "Jane",
    "lastName": "Doe",
    "role": "user"
  }'
```

### 2. Get all users
```bash
curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 3. Get user by ID
```bash
curl -X GET http://localhost:3000/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 4. Get current user profile
```bash
curl -X GET http://localhost:3000/api/users/profile/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 5. Update user
```bash
curl -X PATCH http://localhost:3000/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John Updated",
    "lastName": "Doe Updated",
    "profilePicture": "https://example.com/profile.jpg"
  }'
```

### 6. Delete user
```bash
curl -X DELETE http://localhost:3000/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Trip Management (Requires Authentication)

### 1. Create a new trip
```bash
curl -X POST http://localhost:3000/api/trips \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "European Adventure",
    "description": "A 2-week trip across Europe",
    "startDate": "2025-07-01T00:00:00Z",
    "endDate": "2025-07-15T23:59:59Z",
    "status": "planned",
    "destinations": [
      {
        "name": "Paris",
        "address": "Paris, France",
        "coordinates": {
          "lat": 48.8566,
          "lng": 2.3522
        },
        "startDate": "2025-07-01T00:00:00Z",
        "endDate": "2025-07-05T23:59:59Z",
        "notes": "Visit Eiffel Tower and Louvre"
      },
      {
        "name": "Rome",
        "address": "Rome, Italy",
        "coordinates": {
          "lat": 41.9028,
          "lng": 12.4964
        },
        "startDate": "2025-07-06T00:00:00Z",
        "endDate": "2025-07-10T23:59:59Z",
        "notes": "Explore Colosseum and Vatican"
      }
    ],
    "activities": [
      {
        "name": "Eiffel Tower Visit",
        "description": "Visit the iconic Eiffel Tower",
        "date": "2025-07-02T10:00:00Z",
        "location": "Paris, France",
        "cost": 25.00,
        "notes": "Book tickets in advance"
      }
    ],
    "accommodations": [
      {
        "name": "Hotel Paris Central",
        "address": "123 Champs-Élysées, Paris",
        "checkIn": "2025-07-01T15:00:00Z",
        "checkOut": "2025-07-05T11:00:00Z",
        "cost": 150.00,
        "bookingReference": "HPC123456"
      }
    ],
    "transportation": [
      {
        "type": "Flight",
        "from": "New York",
        "to": "Paris",
        "departure": "2025-07-01T08:00:00Z",
        "arrival": "2025-07-01T20:00:00Z",
        "cost": 800.00,
        "bookingReference": "AF1234"
      }
    ],
    "totalBudget": 5000.00,
    "spentAmount": 0.00,
    "tags": ["europe", "adventure", "culture"],
    "settings": {
      "isPublic": false,
      "allowComments": true,
      "allowSharing": true
    }
  }'
```

### 2. Get all trips for current user
```bash
curl -X GET http://localhost:3000/api/trips \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 3. Get trips with query parameters
```bash
curl -X GET "http://localhost:3000/api/trips?status=planned&limit=10&page=1" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 4. Get trip by ID
```bash
curl -X GET http://localhost:3000/api/trips/TRIP_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 5. Update trip
```bash
curl -X PATCH http://localhost:3000/api/trips/TRIP_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated European Adventure",
    "status": "active",
    "spentAmount": 500.00
  }'
```

### 6. Delete trip
```bash
curl -X DELETE http://localhost:3000/api/trips/TRIP_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Testing Script

Create a file called `test-api.sh` with the following content:

```bash
#!/bin/bash

BASE_URL="http://localhost:3000/api"

echo "🚀 Testing Road Trip Manager API"
echo "================================"

# Test health endpoint
echo "1. Testing health endpoint..."
curl -s -X GET $BASE_URL/health | jq '.'

echo -e "\n2. Testing user registration..."
REGISTER_RESPONSE=$(curl -s -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User"
  }')

echo $REGISTER_RESPONSE | jq '.'

# Extract access token
ACCESS_TOKEN=$(echo $REGISTER_RESPONSE | jq -r '.accessToken')

if [ "$ACCESS_TOKEN" != "null" ]; then
  echo -e "\n3. Testing get profile..."
  curl -s -X GET $BASE_URL/users/profile/me \
    -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'

  echo -e "\n4. Testing create trip..."
  curl -s -X POST $BASE_URL/trips \
    -H "Authorization: Bearer $ACCESS_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "title": "Test Trip",
      "startDate": "2025-07-01T00:00:00Z",
      "endDate": "2025-07-07T23:59:59Z"
    }' | jq '.'

  echo -e "\n5. Testing get trips..."
  curl -s -X GET $BASE_URL/trips \
    -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'
else
  echo "❌ Registration failed, skipping authenticated tests"
fi

echo -e "\n✅ API testing completed!"
```

Make it executable and run:
```bash
chmod +x test-api.sh
./test-api.sh
```

## Error Responses

### Common Error Codes:
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource doesn't exist)
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error

### Example Error Response:
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "timestamp": "2025-09-08T19:50:52.000Z",
  "path": "/api/auth/register"
}
```

## Notes

1. **Authentication**: Most endpoints require a valid JWT token in the `Authorization` header
2. **Content-Type**: Always include `Content-Type: application/json` for POST/PATCH requests
3. **Base URL**: The API is prefixed with `/api` by default
4. **Swagger Documentation**: Available at `http://localhost:3000/api/docs`
5. **Environment**: Make sure MongoDB is running and the application is started with `npm run start:dev`
