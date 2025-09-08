#!/bin/bash

BASE_URL="http://localhost:3000/api"

echo "🚀 Testing Road Trip Manager API"
echo "================================"

# Test health endpoint
echo "1. Testing health endpoint..."
curl -s -X GET $BASE_URL/health | jq '.' || echo "Health check failed"

echo -e "\n2. Testing user registration..."
REGISTER_RESPONSE=$(curl -s -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User"
  }')

echo $REGISTER_RESPONSE | jq '.' || echo "Registration response: $REGISTER_RESPONSE"

# Extract access token
ACCESS_TOKEN=$(echo $REGISTER_RESPONSE | jq -r '.accessToken' 2>/dev/null)

if [ "$ACCESS_TOKEN" != "null" ] && [ "$ACCESS_TOKEN" != "" ]; then
  echo -e "\n3. Testing get profile..."
  curl -s -X GET $BASE_URL/users/profile/me \
    -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.' || echo "Profile request failed"

  echo -e "\n4. Testing create trip..."
  TRIP_RESPONSE=$(curl -s -X POST $BASE_URL/trips \
    -H "Authorization: Bearer $ACCESS_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "title": "Test Trip",
      "startDate": "2025-07-01T00:00:00Z",
      "endDate": "2025-07-07T23:59:59Z"
    }')
  
  echo $TRIP_RESPONSE | jq '.' || echo "Trip creation response: $TRIP_RESPONSE"

  echo -e "\n5. Testing get trips..."
  curl -s -X GET $BASE_URL/trips \
    -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.' || echo "Get trips failed"
else
  echo "❌ Registration failed, skipping authenticated tests"
  echo "Response: $REGISTER_RESPONSE"
fi

echo -e "\n✅ API testing completed!"
