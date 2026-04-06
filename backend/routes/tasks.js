const express = require('express');
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats,
} = require('../controllers/taskController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All task routes are protected
router.use(authenticateToken);

// Get all tasks for the authenticated user
router.get('/', getTasks);

// Get task statistics
router.get('/stats', getTaskStats);

// Get a single task
router.get('/:id', getTask);

// Create a new task
router.post('/', createTask);

// Update a task
router.put('/:id', updateTask);

// Delete a task
router.delete('/:id', deleteTask);

module.exports = router;
