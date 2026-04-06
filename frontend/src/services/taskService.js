import api from './authService';

export const taskService = {
  // Get all tasks for the authenticated user
  getTasks: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/tasks${queryString ? `?${queryString}` : ''}`);
  },

  // Get a single task by ID
  getTask: async (taskId) => {
    return await api.get(`/tasks/${taskId}`);
  },

  // Create a new task
  createTask: async (taskData) => {
    return await api.post('/tasks', taskData);
  },

  // Update an existing task
  updateTask: async (taskId, updateData) => {
    return await api.put(`/tasks/${taskId}`, updateData);
  },

  // Delete a task
  deleteTask: async (taskId) => {
    return await api.delete(`/tasks/${taskId}`);
  },

  // Get task statistics
  getTaskStats: async () => {
    return await api.get('/tasks/stats');
  },

  // Bulk operations
  bulkUpdate: async (taskIds, updateData) => {
    return await api.put('/tasks/bulk', { taskIds, updateData });
  },

  bulkDelete: async (taskIds) => {
    return await api.delete('/tasks/bulk', { data: { taskIds } });
  },
};
