import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me';
const COOKIE = 'token';
const MAX_AGE = 7 * 24 * 3600 * 1000;

export const hash = (pw) => bcrypt.hash(pw, 10);
export const check = (pw, h) => bcrypt.compare(pw, h);

export function issue(res, user) {
  const token = jwt.sign({ sub: user.id, role: user.role }, SECRET, { expiresIn: '7d' });
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'lax', maxAge: MAX_AGE, secure: process.env.NODE_ENV === 'production' });
}

export function clear(res) {
  res.clearCookie(COOKIE);
}

export function current(db) {
  return (req, res, next) => {
    const token = req.cookies?.[COOKIE];
    if (!token) return res.status(401).json({ error: 'not_authenticated' });
    let payload;
    try {
      payload = jwt.verify(token, SECRET);
    } catch {
      return res.status(401).json({ error: 'invalid_token' });
    }
    const user = db.prepare('SELECT id, email, name, role, trainer_id FROM users WHERE id = ?').get(payload.sub);
    if (!user) return res.status(401).json({ error: 'user_gone' });
    req.user = user;
    next();
  };
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ error: 'forbidden', need: roles });
    next();
  };
}
