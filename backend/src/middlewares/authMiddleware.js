import { verifyToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';

export const authMiddleware = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('Token manquant', 401));
  }

  const token = header.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (error) {
    return next(new AppError('Token invalide ou expiré', 401));
  }
};
