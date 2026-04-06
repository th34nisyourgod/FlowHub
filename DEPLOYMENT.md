# 🚀 TaskFlow AI Production Deployment Guide

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Docker Deployment](#docker-deployment)
- [Manual Deployment](#manual-deployment)
- [Monitoring](#monitoring)
- [Troubleshooting](#troubleshooting)

## 🛠️ Prerequisites

### Required Software
- **Docker** 20.10+ and **Docker Compose** 2.0+
- **Node.js** 18+ (for manual deployment)
- **PostgreSQL** 15+ (if not using Docker)
- **Git** for version control

### System Requirements
- **RAM:** Minimum 2GB, Recommended 4GB+
- **Storage:** Minimum 10GB, Recommended 50GB+
- **Network:** Stable internet connection

## 🔧 Environment Setup

### 1. Environment Variables

Create a `.env` file in the project root:

```bash
# Database Configuration
DB_PASSWORD=your_secure_database_password
POSTGRES_DB=taskflow_ai
POSTGRES_USER=postgres

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long

# OpenAI Configuration (optional)
OPENAI_API_KEY=sk-your-actual-openai-api-key

# Production Settings
NODE_ENV=production
FRONTEND_URL=https://yourdomain.com
```

### 2. SSL Certificates (Optional)

For production, place SSL certificates in `./ssl/`:
- `cert.pem` - SSL certificate
- `key.pem` - SSL private key

## 🐳 Docker Deployment (Recommended)

### Quick Start
```bash
# Clone and navigate to project
git clone <your-repo>
cd taskflow-ai

# Make deploy script executable (Unix/Linux/Mac)
chmod +x deploy.sh

# Deploy
./deploy.sh
```

### Manual Docker Commands
```bash
# Build and start all services
docker-compose -f docker-compose.prod.yml up -d --build

# View logs
docker-compose -f docker-compose.prod.yml logs -f backend

# Stop services
docker-compose -f docker-compose.prod.yml down

# Scale services
docker-compose -f docker-compose.prod.yml up -d --scale backend=2
```

## 🖥️ Manual Deployment

### Backend Setup
```bash
cd backend
npm ci --only=production
npm run build
npm start
```

### Frontend Setup
```bash
cd frontend
npm ci --only=production
npm run build

# Serve with nginx or any static file server
npx serve -s dist -l 3000
```

### Database Setup
```bash
# Create database
createdb taskflow_ai

# Run schema
psql -U postgres -d taskflow_ai -f db/schema.sql
```

## 📊 Monitoring

### Health Checks
- **Backend:** `GET /health`
- **Frontend:** `GET /` (should return 200)
- **Database:** PostgreSQL connection status

### Logs
```bash
# Backend logs
docker-compose -f docker-compose.prod.yml logs backend

# Frontend logs  
docker-compose -f docker-compose.prod.yml logs frontend

# Database logs
docker-compose -f docker-compose.prod.yml logs postgres

# All logs
docker-compose -f docker-compose.prod.yml logs
```

### Metrics to Monitor
- **Response Time:** < 200ms target
- **Uptime:** > 99.9% target
- **Error Rate:** < 1% target
- **Memory Usage:** < 80% target
- **CPU Usage:** < 70% target

## 🔧 Configuration

### Production Environment Variables
| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NODE_ENV` | Environment | Yes | `production` |
| `PORT` | Backend Port | Yes | `3001` |
| `DATABASE_URL` | DB Connection | Yes | - |
| `JWT_SECRET` | JWT Secret | Yes | - |
| `OPENAI_API_KEY` | OpenAI Key | Optional | - |
| `FRONTEND_URL` | Frontend URL | Yes | `http://localhost:3000` |

### Performance Tuning
```bash
# nginx.conf optimizations
worker_processes auto;
worker_connections 1024;

# Node.js optimizations
NODE_OPTIONS="--max-old-space-size=4096"

# PostgreSQL optimizations
shared_buffers = 256MB;
effective_cache_size = 1GB;
```

## 🚨 Troubleshooting

### Common Issues

#### 1. Backend Won't Start
```bash
# Check port conflicts
netstat -tulpn | grep :3001

# Check environment
docker-compose -f docker-compose.prod.yml exec backend env | grep NODE_ENV

# View logs
docker-compose -f docker-compose.prod.yml logs backend
```

#### 2. Database Connection Issues
```bash
# Test connection
docker-compose -f docker-compose.prod.yml exec backend npm run db:test

# Check database status
docker-compose -f docker-compose.prod.yml exec postgres pg_isready -U postgres
```

#### 3. Frontend Build Errors
```bash
# Clear cache
rm -rf frontend/node_modules frontend/dist
npm ci

# Check Node version
node --version
```

#### 4. SSL Certificate Issues
```bash
# Test certificate
openssl x509 -in cert.pem -text -noout

# Check expiration
openssl x509 -in cert.pem -noout -dates
```

### Performance Issues

#### High Memory Usage
```bash
# Check container stats
docker stats

# Optimize Node.js memory
NODE_OPTIONS="--max-old-space-size=2048"
```

#### Slow Response Times
```bash
# Profile backend
npm install -g clinic
clinic doctor -- node index.js

# Analyze bundle
npm run build --analyze
```

## 🔒 Security

### Production Security Checklist
- [ ] Change default passwords
- [ ] Use strong JWT secrets
- [ ] Enable HTTPS/SSL
- [ ] Set up firewall rules
- [ ] Enable rate limiting
- [ ] Use environment variables for secrets
- [ ] Regular security updates
- [ ] Backup strategy implemented

### Security Headers
```nginx
add_header X-Frame-Options "SAMEORIGIN";
add_header X-Content-Type-Options "nosniff";
add_header X-XSS-Protection "1; mode=block";
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";
```

## 📈 Scaling

### Horizontal Scaling
```bash
# Scale backend
docker-compose -f docker-compose.prod.yml up -d --scale backend=3

# Load balancer configuration
upstream backend {
    server backend1:3001;
    server backend2:3001;
    server backend3:3001;
}
```

### Database Scaling
```bash
# Read replica setup
# Consider PostgreSQL replication
# Use connection pooling
# Implement caching with Redis
```

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
name: Deploy TaskFlow AI
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to production
        run: |
          docker-compose -f docker-compose.prod.yml up -d --build
```

## 📞 Backup Strategy

### Database Backups
```bash
# Daily backup
0 2 * * * pg_dump -U postgres taskflow_ai > backup_$(date +%Y%m%d).sql

# Automated cleanup
find /backups -name "*.sql" -mtime +7 -delete
```

### Application Backups
```bash
# Backup Docker volumes
docker run --rm -v taskflow_postgres_data:/data -v $(pwd)/backups:/backup ubuntu tar cvf backup_$(date +%Y%m%d).tar /data
```

## 📞 Disaster Recovery

### Rollback Procedure
1. **Stop Services**: `docker-compose down`
2. **Restore Database**: `psql -f backup.sql`
3. **Restore Code**: `git checkout previous-tag`
4. **Restart Services**: `docker-compose up -d`
5. **Verify**: Health checks and smoke tests

## 📞 Support

### Monitoring Tools
- **Prometheus** for metrics collection
- **Grafana** for visualization
- **ELK Stack** for log aggregation
- **Sentry** for error tracking
- **New Relic** for APM

### Contact Information
- **Documentation**: Check `/docs` endpoint
- **Health Monitoring**: Check `/health` endpoint
- **Logs**: Use `docker-compose logs`
- **Support**: Create GitHub issue or contact team

---

## 🎯 Production Deployment Checklist

### Pre-Deployment
- [ ] Environment variables configured
- [ ] SSL certificates ready
- [ ] Database backup completed
- [ ] Health checks passing
- [ ] Load testing completed
- [ ] Security audit passed

### Post-Deployment
- [ ] All services running healthy
- [ ] Monitoring configured
- [ ] Backup schedule set
- [ ] Log rotation configured
- [ ] Performance baseline established

---

**© 2026 TH3AN. All rights reserved.**

For additional support, please refer to the main README.md or create an issue in the project repository.
