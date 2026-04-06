const express = require('express');
const {
  generateTasks,
  saveGeneratedTasks,
  getSmartSuggestions,
} = require('../controllers/aiController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All AI routes are protected
router.use(authenticateToken);

// Generate AI-powered task suggestions
router.post('/generate', generateTasks);

// Save AI-generated tasks to the database
router.post('/save', saveGeneratedTasks);

// Get smart suggestions based on user patterns
router.get('/suggestions', getSmartSuggestions);

module.exports = router;
