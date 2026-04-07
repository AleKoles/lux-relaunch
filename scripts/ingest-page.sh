#!/usr/bin/env sh
# Test single page ingestion
# Usage: ./scripts/ingest-page.sh <api-key> [base-url]
# Example: ./scripts/ingest-page.sh abc123 http://localhost:3000

API_KEY="${1:?Usage: $0 <api-key> [base-url]}"
BASE_URL="${2:-http://localhost:3000}"

echo "--- Ingest single page (minimal) ---"
curl -s -w "\nHTTP %{http_code}\n" \
  -X POST "$BASE_URL/api/ingest/pages" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '{
    "title": "Test Page from Script"
  }' | cat

echo ""
echo "--- Ingest page with all fields ---"
curl -s -w "\nHTTP %{http_code}\n" \
  -X POST "$BASE_URL/api/ingest/pages" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '{
    "title": "Full Featured Test Page",
    "slug": "full-featured-test-page",
    "draft": false,
    "publishedAt": "2026-01-15T10:00:00.000Z",
    "hidden": false,
    "menuindex": 5,
    "meta": {
      "title": "Full Featured Test Page | Site",
      "description": "This is a test page with all fields populated."
    }
  }' | cat

echo ""
echo "--- Ingest draft page ---"
curl -s -w "\nHTTP %{http_code}\n" \
  -X POST "$BASE_URL/api/ingest/pages" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '{
    "title": "Draft Test Page",
    "slug": "draft-test-page",
    "draft": true
  }' | cat

echo ""
echo "--- Duplicate slug (expect 409) ---"
curl -s -w "\nHTTP %{http_code}\n" \
  -X POST "$BASE_URL/api/ingest/pages" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '{
    "title": "Test Page from Script"
  }' | cat

echo ""
echo "--- Missing title (expect 400) ---"
curl -s -w "\nHTTP %{http_code}\n" \
  -X POST "$BASE_URL/api/ingest/pages" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '{
    "slug": "no-title-page"
  }' | cat

echo ""
echo "--- Invalid API key (expect 401) ---"
curl -s -w "\nHTTP %{http_code}\n" \
  -X POST "$BASE_URL/api/ingest/pages" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer invalid-key-000" \
  -d '{
    "title": "Should Fail"
  }' | cat

echo ""
echo "--- No auth header (expect 401) ---"
curl -s -w "\nHTTP %{http_code}\n" \
  -X POST "$BASE_URL/api/ingest/pages" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Should Also Fail"
  }' | cat
