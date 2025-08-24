import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import pool from '../config/database';
import { logger } from '../utils/logger';
import { AuthenticatedSocket, User } from '../types/auth';

// Socket authentication middleware
export const socketAuth = async (socket: AuthenticatedSocket, next: (err?: Error) => void): Promise<void> => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;

    if (!token) {
      return next(new Error('Authentication error: Token required'));
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return next(new Error('JWT_SECRET is not defined'));
    }

    // Verify token
    const decoded = jwt.verify(token as string, secret) as jwt.JwtPayload;
    
    if (!decoded.id) {
      return next(new Error('Authentication error: Invalid token'));
    }

    // Get user from database
    const userQuery = await pool.query(
      'SELECT id, email, first_name, last_name, role FROM users WHERE id = $1',
      [decoded.id]
    );

    if (userQuery.rows.length === 0) {
      return next(new Error('Authentication error: User not found'));
    }

    const user = userQuery.rows[0];
    socket.user = {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role
    };

    next();
  } catch (error) {
    logger.error('Socket authentication error:', error);
    next(new Error('Authentication error'));
  }
};

// Initialize socket handlers
export const initializeSocketHandlers = (io: Server): void => {
  // Apply authentication middleware
  io.use(socketAuth);

  io.on('connection', (socket: AuthenticatedSocket) => {
    logger.info(`User connected: ${socket.user?.email} (${socket.id})`);

    // Handle joining exam room
    socket.on('join-exam', async (data: { examId: string }) => {
      try {
        const { examId } = data;
        const roomName = `exam-${examId}`;
        
        // Join the exam room
        await socket.join(roomName);
        
        logger.info(`User ${socket.user?.email} joined exam room: ${examId}`);
        
        // Send confirmation to the user
        socket.emit('joined-exam', {
          success: true,
          examId,
          message: 'Successfully joined exam room'
        });

      } catch (error) {
        logger.error('Error joining exam room:', error);
        socket.emit('error', {
          message: 'Failed to join exam room'
        });
      }
    });

    // Handle basic chat messages
    socket.on('chat-message', (data: { examId: string; message: string }) => {
      const { examId, message } = data;
      
      socket.to(`exam-${examId}`).emit('chat-message', {
        senderId: socket.user?.id,
        senderEmail: socket.user?.email,
        message,
        timestamp: new Date().toISOString()
      });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      logger.info(`User disconnected: ${socket.user?.email} (${socket.id})`);
    });

    // Handle generic errors
    socket.on('error', (error) => {
      logger.error(`Socket error for user ${socket.user?.email}:`, error);
    });
  });

  logger.info('Socket.IO handlers initialized successfully');
};