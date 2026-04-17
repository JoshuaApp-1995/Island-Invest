import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Plan } from '@prisma/client';

export interface AuthRequest extends Request {
  user?: { userId: string; role: string; email: string; plan: Plan };
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  try {
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not defined in environment variables");
      return res.status(500).json({ error: "Internal server configuration error" });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET) as AuthRequest['user'];
    req.user = decoded;
    next();
  } catch (ex) {
    res.status(400).json({ error: 'Invalid token.' });
  }
};