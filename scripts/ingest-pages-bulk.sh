#!/usr/bin/env sh
# Test bulk page ingestion
# Usage: ./scripts/ingest-pages-bulk.sh <api-key> [base-url]
# Example: ./scripts/ingest-pages-bulk.sh abc123 http://localhost:3000

API_KEY="${1:?Usage: $0 <api-key> [base-url]}"
BASE_URL="${2:-http://localhost:3000}"

echo "--- Bulk ingest 3 pages ---"
curl -s -w "\nHTTP %{http_code}\n" \
  -X POST "$BASE_URL/api/ingest/pages/bulk" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '[
    {
      "title": "Bulk Page One",
      "slug": "bulk-page-one",
      "meta": { "title": "Bulk Page One", "description": "First bulk page." }
    },
    {
      "title": "Bulk Page Two",
      "slug": "bulk-page-two",
      "draft": true
    },
    {
      "title": "Bulk Page Three",
      "hidden": true,
      "menuindex": 10
    }
  ]' | cat

echo ""
echo "--- Bulk with a duplicate slug mixed in (expect 207 with skipped entry) ---"
curl -s -w "\nHTTP %{http_code}\n" \
  -X POST "$BASE_URL/api/ingest/pages/bulk" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '[
    {
      "title": "Brand New Bulk Page",
      "slug": "brand-new-bulk-page"
    },
    {
      "title": "Bulk Page One"
    }
  ]' | cat

echo ""
echo "--- Bulk with a missing title mixed in (expect 207 with error entry) ---"
curl -s -w "\nHTTP %{http_code}\n" \
  -X POST "$BASE_URL/api/ingest/pages/bulk" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '[
    {
      "title": "Valid Page in Mixed Batch",
      "slug": "valid-page-mixed-batch"
    },
    {
      "slug": "missing-title-in-batch"
    }
  ]' | cat

echo ""
echo "--- Empty array (expect 400) ---"
curl -s -w "\nHTTP %{http_code}\n" \
  -X POST "$BASE_URL/api/ingest/pages/bulk" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '[]' | cat

echo ""
echo "--- Not an array (expect 400) ---"
curl -s -w "\nHTTP %{http_code}\n" \
  -X POST "$BASE_URL/api/ingest/pages/bulk" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '{"title": "Not an array"}' | cat

echo ""
echo "--- Invalid API key (expect 401) ---"
curl -s -w "\nHTTP %{http_code}\n" \
  -X POST "$BASE_URL/api/ingest/pages/bulk" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer bad-key" \
  -d '[{"title": "Should Fail"}]' | cat
