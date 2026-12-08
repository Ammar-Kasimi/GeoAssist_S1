import { AppError } from '../utils/AppError.js';

export const roleMiddleware = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('Accès interdit', 403));
    }
    next();
  };
};
