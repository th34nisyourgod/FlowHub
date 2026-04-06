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
  console.warn('Database connection failed in task controller, using temporary storage');
  pool = null;
}

// Validation schemas
const createTaskSchema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  description: Joi.string().max(1000).optional().allow(''),
  due_date: Joi.date().optional().allow(null),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().min(1).max(255).optional(),
  description: Joi.string().max(1000).optional().allow(''),
  status: Joi.string().valid('pending', 'in_progress', 'completed', 'cancelled').optional(),
  due_date: Joi.date().optional().allow(null),
});

// Get all tasks for a user
const getTasks = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { status, limit = 50, offset = 0 } = req.query;

    let tasks, totalCount;

    if (pool) {
      try {
        let query = `
          SELECT id, title, description, status, due_date, created_at, updated_at 
          FROM tasks 
          WHERE user_id = $1
        `;
        const params = [userId];

        if (status) {
          query += ` AND status = $2`;
          params.push(status);
        }

        query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
        params.push(limit, offset);

        const result = await pool.query(query, params);

        // Get total count
        let countQuery = 'SELECT COUNT(*) FROM tasks WHERE user_id = $1';
        const countParams = [userId];

        if (status) {
          countQuery += ' AND status = $2';
          countParams.push(status);
        }

        const countResult = await pool.query(countQuery, countParams);
        totalCount = parseInt(countResult.rows[0].count);
        tasks = result.rows;
      } catch (dbError) {
        console.warn('Database query failed, using temp storage');
        let allTasks = tempStorage.getUserTasks(userId);
        
        if (status) {
          allTasks = allTasks.filter(t => t.status === status);
        }
        
        totalCount = allTasks.length;
        tasks = allTasks.slice(parseInt(offset), parseInt(offset) + parseInt(limit));
      }
    } else {
      let allTasks = tempStorage.getUserTasks(userId);
      
      if (status) {
        allTasks = allTasks.filter(t => t.status === status);
      }
      
      totalCount = allTasks.length;
      tasks = allTasks.slice(parseInt(offset), parseInt(offset) + parseInt(limit));
    }

    res.status(200).json({
      success: true,
      data: {
        tasks: tasks,
        pagination: {
          total: totalCount,
          limit: parseInt(limit),
          offset: parseInt(offset),
        },
      },
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Get a single task by ID
const getTask = async (req, res) => {
  try {
    const userId = req.user.userId;
    const taskId = req.params.id;

    const result = await pool.query(
      'SELECT id, title, description, status, due_date, created_at, updated_at FROM tasks WHERE id = $1 AND user_id = $2',
      [taskId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        task: result.rows[0],
      },
    });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Create a new task
const createTask = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Validate input
    const { error } = createTaskSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const { title, description, due_date } = req.body;

    let task;
    if (pool) {
      try {
        const result = await pool.query(
          'INSERT INTO tasks (user_id, title, description, due_date) VALUES ($1, $2, $3, $4) RETURNING id, title, description, status, due_date, created_at, updated_at',
          [userId, title, description || null, due_date || null]
        );
        task = result.rows[0];
      } catch (dbError) {
        console.warn('Database insert failed, using temp storage');
        task = {
          id: tempStorage.getNextTaskId(),
          user_id: userId,
          title,
          description: description || null,
          status: 'pending',
          due_date: due_date || null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        tempStorage.addTask(task);
      }
    } else {
      task = {
        id: tempStorage.getNextTaskId(),
        user_id: userId,
        title,
        description: description || null,
        status: 'pending',
        due_date: due_date || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      tempStorage.addTask(task);
    }

    // Emit real-time update
    req.io?.emit(`task_update_${userId}`, {
      type: 'created',
      task,
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: {
        task,
      },
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Update a task
const updateTask = async (req, res) => {
  try {
    const userId = req.user.userId;
    const taskId = req.params.id;

    // Validate input
    const { error } = updateTaskSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const { title, description, status, due_date } = req.body;

    // Check if task exists and belongs to user
    const existingTask = await pool.query(
      'SELECT id FROM tasks WHERE id = $1 AND user_id = $2',
      [taskId, userId]
    );

    if (existingTask.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Build dynamic update query
    const updateFields = [];
    const updateValues = [];
    let paramIndex = 1;

    if (title !== undefined) {
      updateFields.push(`title = $${paramIndex++}`);
      updateValues.push(title);
    }
    if (description !== undefined) {
      updateFields.push(`description = $${paramIndex++}`);
      updateValues.push(description);
    }
    if (status !== undefined) {
      updateFields.push(`status = $${paramIndex++}`);
      updateValues.push(status);
    }
    if (due_date !== undefined) {
      updateFields.push(`due_date = $${paramIndex++}`);
      updateValues.push(due_date);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update',
      });
    }

    updateValues.push(taskId, userId);

    const query = `
      UPDATE tasks 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex++} AND user_id = $${paramIndex}
      RETURNING id, title, description, status, due_date, created_at, updated_at
    `;

    const result = await pool.query(query, updateValues);
    const updatedTask = result.rows[0];

    // Emit real-time update
    req.io?.emit(`task_update_${userId}`, {
      type: 'updated',
      task: updatedTask,
    });

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: {
        task: updatedTask,
      },
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Delete a task
const deleteTask = async (req, res) => {
  try {
    const userId = req.user.userId;
    const taskId = req.params.id;

    // Check if task exists and belongs to user
    const existingTask = await pool.query(
      'SELECT id FROM tasks WHERE id = $1 AND user_id = $2',
      [taskId, userId]
    );

    if (existingTask.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    await pool.query('DELETE FROM tasks WHERE id = $1 AND user_id = $2', [taskId, userId]);

    // Emit real-time update
    req.io?.emit(`task_update_${userId}`, {
      type: 'deleted',
      taskId,
    });

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Get task statistics
const getTaskStats = async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await pool.query(
      `SELECT 
        status,
        COUNT(*) as count
      FROM tasks 
      WHERE user_id = $1 
      GROUP BY status`,
      [userId]
    );

    const stats = {
      total: 0,
      pending: 0,
      in_progress: 0,
      completed: 0,
      cancelled: 0,
    };

    result.rows.forEach(row => {
      stats[row.status] = parseInt(row.count);
      stats.total += parseInt(row.count);
    });

    res.status(200).json({
      success: true,
      data: {
        stats,
      },
    });
  } catch (error) {
    console.error('Get task stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

module.exports = {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats,
};
