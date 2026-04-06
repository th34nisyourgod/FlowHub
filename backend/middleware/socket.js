const jwt = require('jsonwebtoken');

// Socket.IO authentication middleware
const authenticateSocket = (socket, next) => {
  const token = socket.handshake.auth.token;

  if (!token) {
    return next(new Error('Authentication token required'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.userId;
    next();
  } catch (err) {
    next(new Error('Invalid or expired token'));
  }
};

// Handle socket connections and events
const handleSocketConnection = (io) => {
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    const userId = socket.userId;
    console.log(`User ${userId} connected to socket`);

    // Join user-specific room for real-time updates
    socket.join(`user_${userId}`);

    // Handle joining task-specific rooms
    socket.on('join_task_room', (taskId) => {
      socket.join(`task_${taskId}`);
      console.log(`User ${userId} joined task room ${taskId}`);
    });

    // Handle leaving task-specific rooms
    socket.on('leave_task_room', (taskId) => {
      socket.leave(`task_${taskId}`);
      console.log(`User ${userId} left task room ${taskId}`);
    });

    // Handle typing indicators
    socket.on('typing_start', (data) => {
      socket.to(`user_${userId}`).emit('user_typing', {
        userId,
        taskId: data.taskId,
        isTyping: true,
      });
    });

    socket.on('typing_stop', (data) => {
      socket.to(`user_${userId}`).emit('user_typing', {
        userId,
        taskId: data.taskId,
        isTyping: false,
      });
    });

    // Handle real-time collaboration
    socket.on('task_update', (data) => {
      socket.to(`task_${data.taskId}`).emit('task_updated', {
        taskId: data.taskId,
        updates: data.updates,
        updatedBy: userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User ${userId} disconnected from socket`);
      
      // Notify other users that this user is no longer typing
      socket.to(`user_${userId}`).emit('user_offline', {
        userId,
        timestamp: new Date().toISOString(),
      });
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error(`Socket error for user ${userId}:`, error);
    });
  });
};

// Helper function to emit task updates to specific users
const emitTaskUpdate = (io, userId, event, data) => {
  io.to(`user_${userId}`).emit(event, {
    ...data,
    timestamp: new Date().toISOString(),
  });
};

// Helper function to emit to specific task room
const emitToTaskRoom = (io, taskId, event, data) => {
  io.to(`task_${taskId}`).emit(event, {
    ...data,
    timestamp: new Date().toISOString(),
  });
};

module.exports = {
  setupSocketHandlers: handleSocketConnection,
  emitTaskUpdate,
  emitToTaskRoom,
};
