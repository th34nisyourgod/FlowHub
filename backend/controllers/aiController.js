const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const Joi = require('joi');

// Initialize OpenAI only if API key is available
let openai;
try {
  if (process.env.OPENAI_API_KEY) {
    const { OpenAI } = require('openai');
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
} catch (error) {
  console.warn('OpenAI module not available or API key missing');
}

// Validation schemas
const generateTasksSchema = Joi.object({
  prompt: Joi.string().min(5).max(500).required(),
  category: Joi.string().valid('work', 'personal', 'health', 'learning', 'business', 'other').optional(),
  priority: Joi.string().valid('low', 'medium', 'high').optional(),
  timeframe: Joi.string().valid('today', 'week', 'month', 'quarter').optional(),
  count: Joi.number().integer().min(1).max(10).optional().default(3),
});

// Generate AI-powered task suggestions
const generateTasks = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Validate input
    const { error } = generateTasksSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const { prompt, category, priority, timeframe, count } = req.body;

    // Check user's existing tasks to avoid duplicates and provide context
    const existingTasksResult = await pool.query(
      'SELECT title, description FROM tasks WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10',
      [userId]
    );

    const existingTasks = existingTasksResult.rows.map(task => task.title);

    // Build the AI prompt
    let aiPrompt = `Generate ${count} specific, actionable tasks based on the following request: "${prompt}".`;

    if (category) {
      aiPrompt += ` These tasks should be related to ${category}.`;
    }

    if (priority) {
      aiPrompt += ` The priority level should be ${priority}.`;
    }

    if (timeframe) {
      aiPrompt += ` These tasks should be achievable within ${timeframe}.`;
    }

    aiPrompt += `

Please respond with a JSON array of objects, where each object has the following structure:
{
  "title": "Clear, concise task title (max 100 characters)",
  "description": "Detailed description of what needs to be done (max 300 characters)",
  "estimated_duration": "Estimated time to complete (e.g., '30 minutes', '2 hours', '1 day')"
}

Guidelines:
- Make tasks specific and measurable
- Break down complex ideas into smaller, manageable tasks
- Avoid vague or overly broad tasks
- Consider the user's timeframe when suggesting complexity
- Make tasks actionable with clear next steps`;

    if (existingTasks.length > 0) {
      aiPrompt += `

User's recent tasks for context: ${existingTasks.join(', ')}

Please avoid suggesting tasks that are too similar to these existing tasks.`;
    }

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful task management assistant that generates practical, actionable tasks. Always respond with valid JSON arrays only.',
        },
        {
          role: 'user',
          content: aiPrompt,
        },
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    const aiResponse = completion.choices[0].message.content.trim();

    // Parse the AI response
    let suggestedTasks;
    try {
      suggestedTasks = JSON.parse(aiResponse);
    } catch (parseError) {
      console.error('Failed to parse AI response:', aiResponse);
      return res.status(500).json({
        success: false,
        message: 'Failed to generate tasks. Please try again.',
      });
    }

    // Validate the response structure
    if (!Array.isArray(suggestedTasks)) {
      return res.status(500).json({
        success: false,
        message: 'Invalid response from AI service.',
      });
    }

    // Add metadata to each task
    const enrichedTasks = suggestedTasks.map((task, index) => ({
      ...task,
      id: `ai_${Date.now()}_${index}`,
      category: category || 'other',
      priority: priority || 'medium',
      timeframe: timeframe || 'week',
      source: 'ai_generated',
    }));

    res.status(200).json({
      success: true,
      message: 'Tasks generated successfully',
      data: {
        tasks: enrichedTasks,
        prompt,
        generated_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('AI task generation error:', error);

    if (error.status === 401) {
      return res.status(500).json({
        success: false,
        message: 'AI service configuration error. Please contact support.',
      });
    }

    if (error.status === 429) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests to AI service. Please try again later.',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to generate tasks. Please try again.',
    });
  }
};

// Save AI-generated tasks to the database
const saveGeneratedTasks = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { tasks } = req.body;

    if (!Array.isArray(tasks) || tasks.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No tasks provided to save.',
      });
    }

    const savedTasks = [];

    for (const task of tasks) {
      const result = await pool.query(
        'INSERT INTO tasks (user_id, title, description, due_date) VALUES ($1, $2, $3, $4) RETURNING id, title, description, status, due_date, created_at, updated_at',
        [userId, task.title, task.description || null, task.due_date || null]
      );

      savedTasks.push(result.rows[0]);
    }

    // Emit real-time updates
    req.io?.emit(`task_update_${userId}`, {
      type: 'bulk_created',
      tasks: savedTasks,
    });

    res.status(201).json({
      success: true,
      message: `${savedTasks.length} tasks saved successfully`,
      data: {
        tasks: savedTasks,
      },
    });
  } catch (error) {
    console.error('Save generated tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save tasks. Please try again.',
    });
  }
};

// Get AI task suggestions based on user patterns
const getSmartSuggestions = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Analyze user's task patterns
    const taskPatternsResult = await pool.query(
      `SELECT 
        title,
        description,
        status,
        EXTRACT(EPOCH FROM (updated_at - created_at))/3600 as completion_hours,
        created_at
      FROM tasks 
      WHERE user_id = $1 
        AND created_at > NOW() - INTERVAL '30 days'
      ORDER BY created_at DESC`,
      [userId]
    );

    const tasks = taskPatternsResult.rows;

    if (tasks.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          suggestions: [],
          message: 'No task history available for suggestions.',
        },
      });
    }

    // Analyze patterns
    const completedTasks = tasks.filter(t => t.status === 'completed');
    const avgCompletionTime = completedTasks.length > 0 
      ? completedTasks.reduce((sum, t) => sum + parseFloat(t.completion_hours), 0) / completedTasks.length 
      : 0;

    // Extract common keywords from task titles
    const commonWords = {};
    tasks.forEach(task => {
      const words = task.title.toLowerCase().split(' ');
      words.forEach(word => {
        if (word.length > 3) {
          commonWords[word] = (commonWords[word] || 0) + 1;
        }
      });
    });

    const topKeywords = Object.entries(commonWords)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([word]) => word);

    // Generate suggestions based on patterns
    let suggestions = [];

    if (topKeywords.length > 0) {
      suggestions.push({
        type: 'pattern_based',
        title: `Continue working on ${topKeywords[0]} related tasks`,
        description: `Based on your recent activity, you frequently work on ${topKeywords.join(', ')} related items.`,
        priority: 'medium',
      });
    }

    if (avgCompletionTime > 0 && avgCompletionTime < 24) {
      suggestions.push({
        type: 'productivity_tip',
        title: 'Quick win tasks',
        description: `You complete tasks quickly on average (${Math.round(avgCompletionTime)} hours). Consider breaking down larger projects into smaller tasks.`,
        priority: 'low',
      });
    }

    const pendingCount = tasks.filter(t => t.status === 'pending').length;
    if (pendingCount > 5) {
      suggestions.push({
        type: 'workload_management',
        title: 'Focus on completing pending tasks',
        description: `You have ${pendingCount} pending tasks. Consider prioritizing and completing some before adding new ones.`,
        priority: 'high',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        suggestions,
        insights: {
          total_tasks: tasks.length,
          completed_tasks: completedTasks.length,
          avg_completion_hours: Math.round(avgCompletionTime * 10) / 10,
          top_keywords,
        },
      },
    });
  } catch (error) {
    console.error('Get smart suggestions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate suggestions.',
    });
  }
};

module.exports = {
  generateTasks,
  saveGeneratedTasks,
  getSmartSuggestions,
};
