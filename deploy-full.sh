#!/bin/bash

# FlowHub Full-Stack Production Deployment Script
# © 2026 TH3AN. All rights reserved.

set -e

echo "🚀 FlowHub Full-Stack Production Deployment"
echo "========================================="
echo "This will deploy the complete application with:"
echo "  • Frontend (React + Vite)"
echo "  • Backend (Node.js + Express)"
echo "  • Database (PostgreSQL)"
echo "  • Cache (Redis)"
echo "  • Reverse Proxy (Nginx)"
echo "  • Monitoring (Prometheus + Grafana)"
echo "  • Logging (ELK Stack)"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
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

print_header() {
    echo -e "${BLUE}[STEP]${NC} $1"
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

# Check system resources
print_header "Checking system resources..."
TOTAL_MEM=$(free -m 2>/dev/null | awk 'NR==2{printf "%.0f", $2/1024}' || echo "Unknown")
if [ "$TOTAL_MEM" != "Unknown" ] && [ "$TOTAL_MEM" -lt 4 ]; then
    print_warning "System has less than 4GB RAM. Performance may be affected."
fi

# Create necessary directories
print_header "Creating directories..."
mkdir -p nginx/ssl
mkdir -p logs/nginx
mkdir -p logs/app
mkdir -p uploads
mkdir -p monitoring/grafana/dashboards
mkdir -p monitoring/grafana/datasources

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    print_header "Creating .env file..."
    cat > .env << EOF
# Database Configuration
DB_PASSWORD=flowhub_secure_password_$(date +%s)

# JWT Configuration
JWT_SECRET=flowhub_jwt_secret_$(date +%s)_minimum_32_characters_long

# Frontend Configuration
FRONTEND_URL=https://localhost

# OpenAI Configuration (optional)
# OPENAI_API_KEY=sk-your-actual-openai-api-key-here

# Grafana Configuration
GRAFANA_PASSWORD=admin123456

# SSL Configuration (for production, replace with actual certificates)
# SSL_CERT_PATH=./nginx/ssl/cert.pem
# SSL_KEY_PATH=./nginx/ssl/key.pem
EOF
    print_warning "Please edit .env file with your actual values before running in production!"
fi

# Create self-signed SSL certificates for development
if [ ! -f nginx/ssl/cert.pem ]; then
    print_header "Creating self-signed SSL certificates..."
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
        -keyout nginx/ssl/key.pem \
        -out nginx/ssl/cert.pem \
        -subj "/C=US/ST=State/L=City/O=FlowHub/CN=localhost" \
        2>/dev/null || {
        print_warning "Could not create SSL certificates. Please create them manually."
    }
fi

# Build frontend
print_header "Building frontend..."
cd frontend
npm ci --only=production
npm run build
cd ..

# Build backend
print_header "Building backend..."
cd backend
npm ci --only=production
npm run build
cd ..

# Stop existing containers
print_header "Stopping existing containers..."
docker-compose -f docker-compose.full.yml down --remove-orphans

# Build and start services
print_header "Building and starting services..."
docker-compose -f docker-compose.full.yml build --no-cache

print_header "Starting services..."
docker-compose -f docker-compose.full.yml up -d

# Wait for services to be ready
print_header "Waiting for services to be ready..."
sleep 60

# Check service health
print_header "Checking service health..."

# Check backend health
BACKEND_HEALTH=$(docker-compose -f docker-compose.full.yml exec -T backend curl -s http://localhost:3001/health 2>/dev/null | jq -r '.success' || echo "false")
if [ "$BACKEND_HEALTH" = "true" ]; then
    print_status "✅ Backend is healthy"
else
    print_error "❌ Backend is not healthy"
fi

# Check frontend
FRONTEND_STATUS=$(docker-compose -f docker-compose.full.yml ps | grep flowhub-frontend | grep "Up" | wc -l)
if [ "$FRONTEND_STATUS" -gt 0 ]; then
    print_status "✅ Frontend is running"
else
    print_error "❌ Frontend is not running"
fi

# Check database
DB_STATUS=$(docker-compose -f docker-compose.full.yml ps | grep flowhub-postgres | grep "Up" | wc -l)
if [ "$DB_STATUS" -gt 0 ]; then
    print_status "✅ Database is running"
else
    print_error "❌ Database is not running"
fi

# Check Redis
REDIS_STATUS=$(docker-compose -f docker-compose.full.yml ps | grep flowhub-redis | grep "Up" | wc -l)
if [ "$REDIS_STATUS" -gt 0 ]; then
    print_status "✅ Redis is running"
else
    print_error "❌ Redis is not running"
fi

# Check Nginx
NGINX_STATUS=$(docker-compose -f docker-compose.full.yml ps | grep flowhub-nginx | grep "Up" | wc -l)
if [ "$NGINX_STATUS" -gt 0 ]; then
    print_status "✅ Nginx is running"
else
    print_error "❌ Nginx is not running"
fi

# Check monitoring services
PROMETHEUS_STATUS=$(docker-compose -f docker-compose.full.yml ps | grep flowhub-prometheus | grep "Up" | wc -l)
if [ "$PROMETHEUS_STATUS" -gt 0 ]; then
    print_status "✅ Prometheus is running"
else
    print_error "❌ Prometheus is not running"
fi

GRAFANA_STATUS=$(docker-compose -f docker-compose.full.yml ps | grep flowhub-grafana | grep "Up" | wc -l)
if [ "$GRAFANA_STATUS" -gt 0 ]; then
    print_status "✅ Grafana is running"
else
    print_error "❌ Grafana is not running"
fi

# Display access information
echo ""
print_header "🌐 Application Access Information:"
echo "   📱 Frontend: https://localhost"
echo "   🔧 Backend API: https://localhost/api"
echo "   📊 Health Check: https://localhost/api/health"
echo ""
print_header "📈 Monitoring Access:"
echo "   📊 Prometheus: http://localhost:9090"
echo "   📈 Grafana: http://localhost:3002 (admin/admin123456)"
echo "   🔍 Kibana: http://localhost:5601"
echo ""
print_header "🗄️ Database Access:"
echo "   🐘 PostgreSQL: localhost:5432"
echo "   🔴 Redis: localhost:6379"
echo ""
print_header "📋 Management Commands:"
echo "   📊 View logs: docker-compose -f docker-compose.full.yml logs -f [service-name]"
echo "   🛑 Stop services: docker-compose -f docker-compose.full.yml down"
echo "   🔄 Restart services: docker-compose -f docker-compose.full.yml restart"
echo "   📦 Update services: docker-compose -f docker-compose.full.yml up -d --build"
echo ""
print_header "🔧 Environment Variables:"
echo "   📝 Edit .env file to change configuration"
echo "   🔐 Change passwords and secrets before production use"
echo "   🌐 Update FRONTEND_URL for your domain"
echo ""
print_status "✅ Full-stack deployment complete!"

# Display running services
echo ""
print_header "Currently running services:"
docker-compose -f docker-compose.full.yml ps

echo ""
print_header "🎯 Next Steps:"
echo "1. 📝 Edit .env file with your actual configuration"
echo "2. 🔐 Change default passwords and secrets"
echo "3. 🌐 Update FRONTEND_URL to your domain"
echo "4. 🔒 Replace SSL certificates with production ones"
echo "5. 📊 Set up Grafana dashboards"
echo "6. 📈 Configure Prometheus alerts"
echo "7. 🔍 Set up Kibana for log analysis"

echo ""
print_status "🎉 FlowHub is now running in full-stack production mode!"
echo "   📖 For documentation, see DEPLOYMENT.md"
echo "   🐛 For issues, check logs with: docker-compose -f docker-compose.full.yml logs"
echo "   📞 For support, create an issue in the repository"
