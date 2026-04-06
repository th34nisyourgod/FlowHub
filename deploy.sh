#!/bin/bash

# TaskFlow AI Production Deployment Script
# © 2026 TH3AN. All rights reserved.

set -e

echo "🚀 TaskFlow AI Production Deployment"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    print_warning "Creating .env file with default values..."
    cat > .env << EOF
# Database Configuration
DB_PASSWORD=taskflow_secure_password_change_in_production

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_in_production

# OpenAI Configuration (optional)
# OPENAI_API_KEY=your_openai_api_key_here
EOF
    print_warning "Please edit .env file with your actual values before running in production!"
fi

# Build and start services
print_status "Building and starting TaskFlow AI services..."

# Stop existing containers
docker-compose -f docker-compose.prod.yml down

# Build new images
docker-compose -f docker-compose.prod.yml build

# Start services
docker-compose -f docker-compose.prod.yml up -d

# Wait for services to be ready
print_status "Waiting for services to be ready..."
sleep 30

# Check service status
print_status "Checking service health..."

# Check backend health
BACKEND_HEALTH=$(docker-compose -f docker-compose.prod.yml exec -T backend curl -s http://localhost:3001/health | jq -r '.success')
if [ "$BACKEND_HEALTH" = "true" ]; then
    print_status "✅ Backend is healthy"
else
    print_error "❌ Backend is not healthy"
fi

# Check frontend
FRONTEND_STATUS=$(docker-compose -f docker-compose.prod.yml ps | grep taskflow-frontend | grep "Up" | wc -l)
if [ "$FRONTEND_STATUS" -gt 0 ]; then
    print_status "✅ Frontend is running"
else
    print_error "❌ Frontend is not running"
fi

# Check database
DB_STATUS=$(docker-compose -f docker-compose.prod.yml ps | grep taskflow-postgres | grep "Up" | wc -l)
if [ "$DB_STATUS" -gt 0 ]; then
    print_status "✅ Database is running"
else
    print_error "❌ Database is not running"
fi

# Display access information
echo ""
print_status "🌐 Application Access Information:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:3001"
echo "   Health Check: http://localhost:3001/health"
echo ""
print_status "📊 View logs with: docker-compose -f docker-compose.prod.yml logs -f [service-name]"
echo ""
print_status "🛑 Stop services with: docker-compose -f docker-compose.prod.yml down"
echo ""
print_status "✅ Deployment complete!"

# Display running services
echo ""
print_status "Currently running services:"
docker-compose -f docker-compose.prod.yml ps
