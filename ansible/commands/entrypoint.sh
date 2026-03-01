#!/bin/sh
# entrypoint.sh

DB_HOST="${DB_HOST:-$(echo $DATABASE_URI | sed -n 's/.*@\([^:]*\).*/\1/p')}"
DB_PORT="${DB_PORT:-5432}"
DB_USER="${DB_USER:-${POSTGRES_USER}}"

echo "Checking database connection to $DB_HOST:$DB_PORT with user $DB_USER..."

until pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER"; do
  echo "Waiting for database at $DB_HOST:$DB_PORT..."
  sleep 2
done

echo "Database is ready."

exec "$@"