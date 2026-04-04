import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  admin?: { email: string };
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  // 1. Log the incoming header so we can visually confirm the backend sees it
  console.log('Incoming Authorization Header:', req.headers.authorization);

  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    console.log('❌ Auth Failed: No token extracted');
    return res.status(401).json({ success: false, error: 'No token provided', data: null, message: 'Unauthorised' });
  }

  try {
    // 2. Check if the secret even exists!
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing from environment variables!");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { email: string };
    req.admin = decoded;
    next();
  } catch (error: any) {
    // 3. THIS is the golden ticket. It will tell you exactly why it failed.
    console.error('❌ JWT Verification Failed:', error.message);
    return res.status(401).json({ success: false, error: 'Invalid token', data: null, message: 'Unauthorised' });
  }
}