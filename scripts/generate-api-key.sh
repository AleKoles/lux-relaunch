#!/usr/bin/env sh
# Generate an API key via the admin endpoint (requires admin session cookie or credentials)
# Usage: ./scripts/generate-api-key.sh <email> <password> [base-url]
# Example: ./scripts/generate-api-key.sh admin@example.com secret http://localhost:3000

EMAIL="${1:?Usage: $0 <email> <password> [base-url]}"
PASSWORD="${2:?Usage: $0 <email> <password> [base-url]}"
BASE_URL="${3:-http://localhost:3000}"
COOKIE_JAR="$(mktemp)"

echo "--- Login ---"
LOGIN=$(curl -s -c "$COOKIE_JAR" \
  -X POST "$BASE_URL/api/users/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"$EMAIL\", \"password\": \"$PASSWORD\"}")
echo "$LOGIN"

TOKEN=$(echo "$LOGIN" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
if [ -z "$TOKEN" ]; then
  echo "Login failed — check credentials."
  rm -f "$COOKIE_JAR"
  exit 1
fi

echo ""
echo "--- Generate API key ---"
curl -s -w "\nHTTP %{http_code}\n" \
  -X POST "$BASE_URL/api/api-keys/generate" \
  -H "Content-Type: application/json" \
  -H "Authorization: JWT $TOKEN" \
  -d '{
    "label": "Test Key (script)",
    "allowedDomains": [
      { "value": "*" }
    ]
  }' | cat

rm -f "$COOKIE_JAR"
