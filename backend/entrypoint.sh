#!/bin/bash
set -e

echo "⏳ Waiting for MySQL..."
while ! python -c "import MySQLdb; MySQLdb.connect(host='${DB_HOST:-db}', port=int('${DB_PORT:-3306}'), user='${DB_USER:-root}', passwd='${DB_PASSWORD:-edubridge}')" 2>/dev/null; do
    sleep 2
done
echo "✅ MySQL is ready!"

echo "🔄 Running migrations..."
python manage.py migrate --noinput

echo "🌱 Seeding data..."
python manage.py seed_courses 2>/dev/null || true
python manage.py seed_quizzes 2>/dev/null || true

echo "🚀 Starting Django server..."
exec python manage.py runserver 0.0.0.0:8000
