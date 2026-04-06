import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaTasks, 
  FaPlus, 
  FaBrain, 
  FaChartLine, 
  FaClock,
  FaCheckCircle,
  FaSpinner,
  FaSignOutAlt,
  FaUserCircle
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import { taskService } from '../services/taskService';
import { aiService } from '../services/aiService';

const Dashboard = ({ user, onLogout }) => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, in_progress: 0, completed: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiGeneratedTasks, setAiGeneratedTasks] = useState([]);
  const [isGeneratingTasks, setIsGeneratingTasks] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '' });

  useEffect(() => {
    loadTasks();
    loadStats();
  }, []);

  const loadTasks = async () => {
    try {
      const response = await taskService.getTasks();
      if (response.success) {
        setTasks(response.data.tasks);
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
      toast.error('Failed to load tasks');
    } finally {
      setIsLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await taskService.getTaskStats();
      if (response.success) {
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    try {
      const response = await taskService.createTask(newTask);
      if (response.success) {
        setTasks(prev => [response.data.task, ...prev]);
        setNewTask({ title: '', description: '' });
        toast.success('Task created successfully!');
        loadStats();
      }
    } catch (error) {
      console.error('Error creating task:', error);
      toast.error('Failed to create task');
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      const response = await taskService.updateTask(taskId, { status: newStatus });
      if (response.success) {
        setTasks(prev => prev.map(task => 
          task.id === taskId ? response.data.task : task
        ));
        toast.success('Task updated successfully!');
        loadStats();
      }
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error('Failed to update task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      const response = await taskService.deleteTask(taskId);
      if (response.success) {
        setTasks(prev => prev.filter(task => task.id !== taskId));
        toast.success('Task deleted successfully!');
        loadStats();
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      toast.error('Failed to delete task');
    }
  };

  const handleGenerateTasks = async () => {
    if (!aiPrompt.trim()) return;

    setIsGeneratingTasks(true);
    try {
      const response = await aiService.generateTasks({
        prompt: aiPrompt,
        count: 3,
        category: 'work',
        priority: 'medium',
        timeframe: 'week'
      });

      if (response.success) {
        setAiGeneratedTasks(response.data.tasks);
        toast.success('Tasks generated successfully!');
      }
    } catch (error) {
      console.error('Error generating tasks:', error);
      toast.error('Failed to generate tasks');
    } finally {
      setIsGeneratingTasks(false);
    }
  };

  const handleSaveGeneratedTasks = async () => {
    try {
      const response = await aiService.saveGeneratedTasks(aiGeneratedTasks);
      if (response.success) {
        setTasks(prev => [...response.data.tasks, ...prev]);
        setAiGeneratedTasks([]);
        setAiPrompt('');
        setShowAIGenerator(false);
        toast.success('Tasks saved successfully!');
        loadStats();
      }
    } catch (error) {
      console.error('Error saving tasks:', error);
      toast.error('Failed to save tasks');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'status-pending';
      case 'in_progress': return 'status-in-progress';
      case 'completed': return 'status-completed';
      case 'cancelled': return 'status-cancelled';
      default: return 'status-pending';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <FaCheckCircle className="text-success-600" />;
      case 'in_progress': return <FaSpinner className="text-primary-600 animate-spin" />;
      default: return <FaClock className="text-warning-600" />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-secondary-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Header */}
      <header className="bg-white shadow-soft border-b border-secondary-100">
        <div className="container-custom">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center text-white">
                <FaTasks className="text-sm" />
              </div>
              <h1 className="text-xl font-bold text-secondary-900">TaskFlow AI Dashboard</h1>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <FaUserCircle className="text-secondary-600" />
                <span className="text-sm font-medium text-secondary-700">{user.name}</span>
              </div>
              <button
                onClick={onLogout}
                className="btn btn-ghost text-sm"
              >
                <FaSignOutAlt className="mr-2" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container-custom py-8">
        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          {[
            { label: 'Total Tasks', value: stats.total, color: 'primary', icon: <FaTasks /> },
            { label: 'Pending', value: stats.pending, color: 'warning', icon: <FaClock /> },
            { label: 'In Progress', value: stats.in_progress, color: 'primary', icon: <FaSpinner /> },
            { label: 'Completed', value: stats.completed, color: 'success', icon: <FaCheckCircle /> },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card-hover"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-secondary-600 mb-1">{stat.label}</p>
                  <p className="text-2xl font-bold text-secondary-900">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 bg-${stat.color}-100 text-${stat.color}-600 rounded-lg flex items-center justify-center text-xl`}>
                  {stat.icon}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Add Task */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="card"
            >
              <h2 className="text-lg font-semibold text-secondary-900 mb-4">Quick Add Task</h2>
              <form onSubmit={handleCreateTask} className="space-y-4">
                <input
                  type="text"
                  placeholder="Task title..."
                  value={newTask.title}
                  onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                  className="input"
                  required
                />
                <textarea
                  placeholder="Description (optional)..."
                  value={newTask.description}
                  onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                  className="input resize-none"
                  rows={2}
                />
                <button type="submit" className="btn btn-primary w-full">
                  <FaPlus className="mr-2" />
                  Add Task
                </button>
              </form>
            </motion.div>

            {/* AI Task Generator */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-secondary-900 flex items-center">
                  <FaBrain className="mr-2 text-primary-600" />
                  AI Task Generator
                </h2>
                <button
                  onClick={() => setShowAIGenerator(!showAIGenerator)}
                  className="btn btn-accent"
                >
                  {showAIGenerator ? 'Hide' : 'Generate'} Tasks
                </button>
              </div>

              {showAIGenerator && (
                <div className="space-y-4">
                  <textarea
                    placeholder="Describe what you want to accomplish..."
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    className="input resize-none"
                    rows={3}
                  />
                  <button
                    onClick={handleGenerateTasks}
                    disabled={isGeneratingTasks || !aiPrompt.trim()}
                    className="btn btn-primary w-full disabled:opacity-50"
                  >
                    {isGeneratingTasks ? (
                      <>
                        <FaSpinner className="mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <FaBrain className="mr-2" />
                        Generate Tasks
                      </>
                    )}
                  </button>

                  {aiGeneratedTasks.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium text-secondary-900">Generated Tasks</h3>
                        <button
                          onClick={handleSaveGeneratedTasks}
                          className="btn btn-success text-sm"
                        >
                          Save All Tasks
                        </button>
                      </div>
                      {aiGeneratedTasks.map((task, index) => (
                        <div key={index} className="p-3 bg-primary-50 rounded-lg border border-primary-200">
                          <h4 className="font-medium text-secondary-900">{task.title}</h4>
                          <p className="text-sm text-secondary-600 mt-1">{task.description}</p>
                          <p className="text-xs text-primary-600 mt-2">Estimated: {task.estimated_duration}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>

            {/* Tasks List */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="card"
            >
              <h2 className="text-lg font-semibold text-secondary-900 mb-4">Your Tasks</h2>
              
              {tasks.length === 0 ? (
                <div className="text-center py-8">
                  <FaTasks className="text-4xl text-secondary-300 mx-auto mb-4" />
                  <p className="text-secondary-600">No tasks yet. Create your first task!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {tasks.map((task) => (
                    <div key={task.id} className="task-card">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            {getStatusIcon(task.status)}
                            <h3 className="font-medium text-secondary-900">{task.title}</h3>
                            <span className={getStatusColor(task.status)}>
                              {task.status.replace('_', ' ')}
                            </span>
                          </div>
                          {task.description && (
                            <p className="text-sm text-secondary-600 mt-2 ml-8">{task.description}</p>
                          )}
                          {task.due_date && (
                            <p className="text-xs text-secondary-500 mt-2 ml-8">
                              Due: {new Date(task.due_date).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {task.status !== 'completed' && (
                            <select
                              value={task.status}
                              onChange={(e) => handleUpdateTaskStatus(task.id, e.target.value)}
                              className="text-sm border border-secondary-300 rounded px-2 py-1"
                            >
                              <option value="pending">Pending</option>
                              <option value="in_progress">In Progress</option>
                              <option value="completed">Completed</option>
                            </select>
                          )}
                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            className="text-error-600 hover:text-error-700 text-sm"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Productivity Insights */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
              className="card"
            >
              <h2 className="text-lg font-semibold text-secondary-900 mb-4 flex items-center">
                <FaChartLine className="mr-2 text-primary-600" />
                Productivity Insights
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-secondary-600">Completion Rate</span>
                  <span className="text-sm font-medium text-secondary-900">
                    {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
                  </span>
                </div>
                <div className="w-full bg-secondary-200 rounded-full h-2">
                  <div 
                    className="bg-success-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${stats.total > 0 ? (stats.completed / stats.total) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </motion.div>

            {/* Quick Tips */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 }}
              className="card"
            >
              <h2 className="text-lg font-semibold text-secondary-900 mb-4">Quick Tips</h2>
              <div className="space-y-3">
                <div className="p-3 bg-primary-50 rounded-lg">
                  <p className="text-sm text-secondary-700">
                    💡 Use the AI Task Generator to break down large projects into manageable tasks.
                  </p>
                </div>
                <div className="p-3 bg-accent-50 rounded-lg">
                  <p className="text-sm text-secondary-700">
                    🎯 Update task statuses regularly to track your progress accurately.
                  </p>
                </div>
                <div className="p-3 bg-success-50 rounded-lg">
                  <p className="text-sm text-secondary-700">
                    ✅ Complete small tasks first to build momentum for larger ones.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
