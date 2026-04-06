import React from 'react';
import { FaChartBar, FaChartPie, FaCalendarCheck, FaClock } from 'react-icons/fa';

const TaskStatistics = ({ tasks }) => {
  const stats = {
    total: tasks?.length || 0,
    completed: tasks?.filter(task => task.status === 'completed').length || 0,
    inProgress: tasks?.filter(task => task.status === 'in_progress').length || 0,
    pending: tasks?.filter(task => task.status === 'pending').length || 0,
    overdue: tasks?.filter(task => {
      return task.status !== 'completed' && new Date(task.due_date) < new Date();
    }).length || 0,
  };

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  // Tasks by category
  const tasksByCategory = tasks?.reduce((acc, task) => {
    if (task.category) {
      acc[task.category] = (acc[task.category] || 0) + 1;
    }
    return acc;
  }, {}) || {};

  // Tasks by priority
  const tasksByPriority = {
    high: tasks?.filter(task => task.priority === 'high').length || 0,
    medium: tasks?.filter(task => task.priority === 'medium').length || 0,
    low: tasks?.filter(task => task.priority === 'low').length || 0,
  };

  // Productivity score (0-100)
  const productivityScore = Math.min(100, Math.round(
    (stats.completed * 10) + 
    (stats.inProgress * 5) + 
    (completionRate * 2)
  ));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      
      {/* Total Tasks */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <FaChartBar className="text-primary-600 text-2xl" />
          <span className="text-2xl font-bold text-secondary-900 dark:text-white">
            {stats.total}
          </span>
        </div>
        <h3 className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
          Total Tasks
        </h3>
      </div>

      {/* Completed */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <FaCalendarCheck className="text-success-600 text-2xl" />
          <span className="text-2xl font-bold text-secondary-900 dark:text-white">
            {stats.completed}
          </span>
        </div>
        <h3 className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
          Completed
        </h3>
      </div>

      {/* In Progress */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <FaClock className="text-warning-600 text-2xl" />
          <span className="text-2xl font-bold text-secondary-900 dark:text-white">
            {stats.inProgress}
          </span>
        </div>
        <h3 className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
          In Progress
        </h3>
      </div>

      {/* Overdue */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="text-error-600 text-2xl">⚠</div>
          <span className="text-2xl font-bold text-secondary-900 dark:text-white">
            {stats.overdue}
          </span>
        </div>
        <h3 className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
          Overdue
        </h3>
      </div>

      {/* Completion Rate */}
      <div className="card p-4 lg:col-span-2">
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">
              Completion Rate
            </h3>
            <span className={`text-2xl font-bold ${
              completionRate >= 80 ? 'text-success-600' : 
              completionRate >= 60 ? 'text-warning-600' : 'text-error-600'
            }`}>
              {completionRate}%
            </span>
          </div>
          <div className="w-full bg-secondary-200 dark:bg-secondary-700 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all duration-500 ${
                completionRate >= 80 ? 'bg-success-600' : 
                completionRate >= 60 ? 'bg-warning-600' : 'bg-error-600'
              }`}
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Priority Distribution */}
      <div className="card p-4">
        <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
          Priority Distribution
        </h3>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-secondary-600 dark:text-secondary-400">High</span>
            <span className="font-medium text-error-600">{tasksByPriority.high}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-secondary-600 dark:text-secondary-400">Medium</span>
            <span className="font-medium text-warning-600">{tasksByPriority.medium}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-secondary-600 dark:text-secondary-400">Low</span>
            <span className="font-medium text-success-600">{tasksByPriority.low}</span>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      {Object.keys(tasksByCategory).length > 0 && (
        <div className="card p-4 lg:col-span-2">
          <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
            Categories
          </h3>
          <div className="space-y-2">
            {Object.entries(tasksByCategory).map(([category, count]) => (
              <div key={category} className="flex justify-between items-center">
                <span className="text-sm text-secondary-600 dark:text-secondary-400 truncate">
                  {category}
                </span>
                <span className="font-medium text-primary-600">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Productivity Score */}
      <div className="card p-4">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-2">
            Productivity Score
          </h3>
          <div className={`text-3xl font-bold ${
            productivityScore >= 80 ? 'text-success-600' : 
            productivityScore >= 60 ? 'text-warning-600' : 'text-error-600'
          }`}>
            {productivityScore}
          </div>
          <div className="text-sm text-secondary-600 dark:text-secondary-400 mt-1">
            {productivityScore >= 80 ? 'Excellent!' : 
             productivityScore >= 60 ? 'Good' : 
             productivityScore >= 40 ? 'Fair' : 'Needs Improvement'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskStatistics;
