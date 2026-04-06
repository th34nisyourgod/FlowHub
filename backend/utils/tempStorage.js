// Temporary in-memory storage for demo purposes
// This is used when database is not available

const tempUsers = [];
const tempTasks = [];

// User operations
exports.addUser = (user) => {
  tempUsers.push(user);
};

exports.findUserByEmail = (email) => {
  return tempUsers.find(u => u.email === email);
};

exports.findUserById = (id) => {
  return tempUsers.find(u => u.id === parseInt(id));
};

// Task operations
exports.addTask = (task) => {
  tempTasks.push(task);
};

exports.getUserTasks = (userId) => {
  return tempTasks.filter(t => t.user_id === parseInt(userId));
};

exports.updateTask = (taskId, updates) => {
  const taskIndex = tempTasks.findIndex(t => t.id === parseInt(taskId));
  if (taskIndex !== -1) {
    tempTasks[taskIndex] = { ...tempTasks[taskIndex], ...updates };
    return tempTasks[taskIndex];
  }
  return null;
};

exports.deleteTask = (taskId) => {
  const taskIndex = tempTasks.findIndex(t => t.id === parseInt(taskId));
  if (taskIndex !== -1) {
    return tempTasks.splice(taskIndex, 1)[0];
  }
  return null;
};

exports.getAllTasks = () => {
  return tempTasks;
};

// Get next ID
exports.getNextUserId = () => {
  return tempUsers.length > 0 ? Math.max(...tempUsers.map(u => u.id)) + 1 : 1;
};

exports.getNextTaskId = () => {
  return tempTasks.length > 0 ? Math.max(...tempTasks.map(t => t.id)) + 1 : 1;
};

// For debugging
exports.getStorageStats = () => {
  return {
    users: tempUsers.length,
    tasks: tempTasks.length
  };
};
