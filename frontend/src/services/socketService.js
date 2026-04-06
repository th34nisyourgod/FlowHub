import { io } from 'socket.io-client';
import { useEffect } from 'react';

class SocketService {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.listeners = new Map();
  }

  // Connect to Socket.IO server
  connect(token) {
    if (this.socket && this.connected) {
      return;
    }

    this.socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
      auth: {
        token: token,
      },
      transports: ['websocket', 'polling'],
    });

    // Connection events
    this.socket.on('connect', () => {
      console.log('Connected to Socket.IO server');
      this.connected = true;
      this.emit('socket_connected', { connected: true });
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected from Socket.IO server:', reason);
      this.connected = false;
      this.emit('socket_disconnected', { reason });
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket.IO connection error:', error);
      this.emit('socket_error', { error: error.message });
    });

    // Task update events
    this.socket.on('task_update', (data) => {
      this.emit('task_update', data);
    });

    // User-specific task updates
    this.socket.on('task_update_' + this.getUserIdFromToken(token), (data) => {
      this.emit('user_task_update', data);
    });

    // Typing indicators
    this.socket.on('user_typing', (data) => {
      this.emit('user_typing', data);
    });

    // User online/offline status
    this.socket.on('user_online', (data) => {
      this.emit('user_online', data);
    });

    this.socket.on('user_offline', (data) => {
      this.emit('user_offline', data);
    });

    // Collaboration events
    this.socket.on('task_updated', (data) => {
      this.emit('task_collaboration_update', data);
    });
  }

  // Disconnect from Socket.IO server
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
    }
  }

  // Join a task-specific room
  joinTaskRoom(taskId) {
    if (this.socket && this.connected) {
      this.socket.emit('join_task_room', { taskId });
    }
  }

  // Leave a task-specific room
  leaveTaskRoom(taskId) {
    if (this.socket && this.connected) {
      this.socket.emit('leave_task_room', { taskId });
    }
  }

  // Emit typing start event
  startTyping(taskId) {
    if (this.socket && this.connected) {
      this.socket.emit('typing_start', { taskId });
    }
  }

  // Emit typing stop event
  stopTyping(taskId) {
    if (this.socket && this.connected) {
      this.socket.emit('typing_stop', { taskId });
    }
  }

  // Emit task update event
  emitTaskUpdate(taskId, updates) {
    if (this.socket && this.connected) {
      this.socket.emit('task_update', { taskId, updates });
    }
  }

  // Add event listener
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
  }

  // Remove event listener
  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }

  // Emit custom event
  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in socket event listener for ${event}:`, error);
        }
      });
    }
  }

  // Check if connected
  isConnected() {
    return this.connected;
  }

  // Get user ID from JWT token
  getUserIdFromToken(token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.userId;
    } catch (error) {
      console.error('Error parsing JWT token:', error);
      return null;
    }
  }

  // Get socket instance
  getSocket() {
    return this.socket;
  }
}

// Create singleton instance
const socketService = new SocketService();

export default socketService;
