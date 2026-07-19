#!/usr/bin/env bash
set -e

echo "🚀 Starting Care Connect Production Deployment..."

# Stop any running development containers
docker compose down || true

# Build and start production services
echo "📦 Building production Docker images..."
docker compose -f docker-compose.prod.yml up -d --build

echo "✅ Deployment Successful!"
echo "🌐 Care Connect is now live at: http://localhost:8080 (or http://<YOUR_SERVER_IP>:8080)"
