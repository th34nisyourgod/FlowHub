// Test setup file
const { Pool } = require('pg');

// Global test database setup
beforeAll(async () => {
  // Set test environment variables
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_jwt_secret_key';
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || 'postgresql://test:test@localhost:5432/taskflow_test';
  process.env.OPENAI_API_KEY = 'test_openai_key';
});

// Clean up after all tests
afterAll(async () => {
  // Close any remaining database connections
  const pool = new Pool({
    connectionString: process.env.TEST_DATABASE_URL,
  });
  await pool.end();
});
