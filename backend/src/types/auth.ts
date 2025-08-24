import { Request } from 'express';
import { Socket } from 'socket.io';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'proctor' | 'candidate';
}

export interface AuthenticatedRequest extends Request {
  user?: User;
}

export interface AuthenticatedSocket extends Socket {
  user?: User;
}