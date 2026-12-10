export const errorMiddleware = (err, req, res, next) => {
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Identifiant invalide' });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Erreur interne du serveur';

  res.status(statusCode).json({ message });
};
