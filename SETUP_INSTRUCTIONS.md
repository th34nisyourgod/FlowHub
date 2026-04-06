# 🚀 TaskFlow AI Setup Instructions

## Required Environment Files

### 1. Backend Environment File
Create `backend/.env` with the following content:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DATABASE_URL=postgresql://postgres:password@localhost:5432/taskflow_ai

# JWT Configuration
JWT_SECRET=taskflow_ai_super_secret_jwt_key_2026_th3an_make_it_long_and_random
JWT_EXPIRES_IN=7d

# OpenAI Configuration
OPENAI_API_KEY=your_actual_openai_api_key_here

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000
```

### 2. Frontend Environment File
Create `frontend/.env.local` with the following content:

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

## Database Setup

1. Install PostgreSQL
2. Create database: `taskflow_ai`
3. Run schema: `psql -U postgres -d taskflow_ai -f backend/db/schema.sql`

## Running the Application

### Backend
```bash
cd backend
npm run dev
```

### Frontend
```bash
cd frontend
npm run dev
```

## Access Points

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/health

## Notes

- Replace `your_actual_openai_api_key_here` with your real OpenAI API key
- Database credentials can be adjusted based on your PostgreSQL setup
- The application will work without OpenAI key, but AI features will be disabled
