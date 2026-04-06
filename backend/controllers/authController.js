const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const Joi = require('joi');
const tempStorage = require('../utils/tempStorage');

// Database connection (will fail gracefully to temp storage)
let pool;
try {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });
} catch (error) {
  console.warn('Database connection failed, using temporary storage');
  pool = null;
}

// Validation schemas
const registerSchema = Joi.object({
  name: Joi.string().min(2).max(255).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// Register user
const register = async (req, res) => {
  try {
    // Validate input
    const { error } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        success: false, 
        message: error.details[0].message 
      });
    }

    const { name, email, password } = req.body;

    // Check if user already exists (database or temp storage)
    let existingUser;
    if (pool) {
      try {
        existingUser = await pool.query(
          'SELECT id FROM users WHERE email = $1',
          [email]
        );
      } catch (dbError) {
        console.warn('Database query failed, checking temp storage');
        existingUser = { rows: tempStorage.findUserByEmail(email) ? [tempStorage.findUserByEmail(email)] : [] };
      }
    } else {
      const tempUser = tempStorage.findUserByEmail(email);
      existingUser = { rows: tempUser ? [tempUser] : [] };
    }

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'User with this email already exists',
      });
    }

    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create user (database or temp storage)
    let user;
    if (pool) {
      try {
        const result = await pool.query(
          'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, created_at',
          [name, email, passwordHash]
        );
        user = result.rows[0];
      } catch (dbError) {
        console.warn('Database insert failed, using temp storage');
        user = {
          id: tempStorage.getNextUserId(),
          name,
          email,
          created_at: new Date().toISOString()
        };
        tempStorage.addUser({ ...user, password_hash: passwordHash });
      }
    } else {
      user = {
        id: tempStorage.getNextUserId(),
        name,
        email,
        created_at: new Date().toISOString()
      };
      tempStorage.addUser({ ...user, password_hash: passwordHash });
    }

    // Generate token
    const token = generateToken(user.id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.created_at,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Login user
const login = async (req, res) => {
  try {
    // Validate input
    const { error } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        success: false, 
        message: error.details[0].message 
      });
    }

    const { email, password } = req.body;

    // Find user (database or temp storage)
    let result;
    if (pool) {
      try {
        result = await pool.query(
          'SELECT id, name, email, password_hash FROM users WHERE email = $1',
          [email]
        );
      } catch (dbError) {
        console.warn('Database query failed, checking temp storage');
        const tempUser = tempStorage.findUserByEmail(email);
        result = { rows: tempUser ? [tempUser] : [] };
      }
    } else {
      const tempUser = tempStorage.findUserByEmail(email);
      result = { rows: tempUser ? [tempUser] : [] };
    }

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    const user = result.rows[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Generate token
    const token = generateToken(user.id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Get current user profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    let result;
    if (pool) {
      try {
        result = await pool.query(
          'SELECT id, name, email, created_at FROM users WHERE id = $1',
          [userId]
        );
      } catch (dbError) {
        console.warn('Database query failed, checking temp storage');
        const tempUser = tempStorage.findUserById(userId);
        result = { rows: tempUser ? [tempUser] : [] };
      }
    } else {
      const tempUser = tempStorage.findUserById(userId);
      result = { rows: tempUser ? [tempUser] : [] };
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const user = result.rows[0];

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.created_at,
        },
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
};
