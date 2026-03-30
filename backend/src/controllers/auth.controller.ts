import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;

  if (
    email !== process.env.ADMIN_EMAIL ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return res.status(401).json({
      success: false,
      data: null,
      error: 'Invalid credentials',
      message: 'Login failed',
    });
  }

  const token = jwt.sign({ email }, process.env.JWT_SECRET as string, { expiresIn: '24h' });

  return res.status(200).json({
    success: true,
    data: { token },
    error: null,
    message: 'Login successful',
  });
}