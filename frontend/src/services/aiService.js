import api from './authService';

export const aiService = {
  // Generate AI-powered task suggestions
  generateTasks: async (params) => {
    return await api.post('/ai/generate', params);
  },

  // Save AI-generated tasks to the database
  saveGeneratedTasks: async (tasks) => {
    return await api.post('/ai/save', { tasks });
  },

  // Get smart suggestions based on user patterns
  getSmartSuggestions: async () => {
    return await api.get('/ai/suggestions');
  },

  // Get AI insights and analytics
  getAIInsights: async () => {
    return await api.get('/ai/insights');
  },

  // Get task optimization suggestions
  getOptimizationSuggestions: async (taskId) => {
    return await api.get(`/ai/optimize/${taskId}`);
  },

  // Get AI-powered task recommendations
  getRecommendations: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/ai/recommendations${queryString ? `?${queryString}` : ''}`);
  },
};
