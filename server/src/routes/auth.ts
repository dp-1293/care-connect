import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { AuthRequest } from '../types.js';

const r = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'care_connect_free_jwt_secret_2026';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'care_connect_free_refresh_secret_2026';

const sign = (u: any, refresh = false) =>
  jwt.sign(
    { id: u.id, role: u.role, centerId: u.centerId, name: u.name, phone: u.phone },
    refresh ? JWT_REFRESH_SECRET : JWT_SECRET,
    { expiresIn: refresh ? '7d' : '30m' }
  );

r.post('/login', async (req, res) => {
  const { email, password } = z
    .object({ email: z.string().email(), password: z.string().min(1) })
    .parse(req.body);

  const u = await prisma.user.findUnique({ where: { email } });
  if (!u) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const match = await bcrypt.compare(password, u.passwordHash);
  if (!match) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const refreshToken = sign(u, true);
  await prisma.user.update({ where: { id: u.id }, data: { refreshToken } });

  res.json({
    accessToken: sign(u),
    refreshToken,
    user: { id: u.id, name: u.name, email: u.email, role: u.role, centerId: u.centerId, phone: u.phone }
  });
});

r.post('/refresh', async (req, res) => {
  const { refreshToken } = z.object({ refreshToken: z.string() }).parse(req.body);
  try {
    const p = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as any;
    const u = await prisma.user.findUnique({ where: { id: p.id } });
    if (!u || u.refreshToken !== refreshToken)
      return res.status(401).json({ message: 'Invalid refresh token' });
    res.json({ accessToken: sign(u) });
  } catch {
    res.status(401).json({ message: 'Invalid refresh token' });
  }
});

r.get('/me', authenticate, async (req: AuthRequest, res) =>
  res.json(
    await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { id: true, name: true, email: true, role: true, phone: true, centerId: true }
    })
  )
);

r.post('/logout', authenticate, async (req: AuthRequest, res) => {
  await prisma.user.update({ where: { id: req.user!.id }, data: { refreshToken: null } });
  res.status(204).send();
});

export default r;
