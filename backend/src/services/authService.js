import bcrypt from 'bcryptjs';
import userRepository from '../Repositories/UserRepository.js';
import { createToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';

const sanitizeUser = (user) => {
  const userObj = user.toObject();
  delete userObj.motDePasse;
  return userObj;
};

class AuthService {
  async login(email, motDePasse) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await userRepository.findUser(normalizedEmail);

    if (!user || !(await bcrypt.compare(motDePasse, user.motDePasse))) {
      throw new AppError('Email ou mot de passe incorrect', 401);
    }

    const token = createToken({ id: user._id, role: user.role });

    return {
      token,
      user: sanitizeUser(user),
    };
  }

  async getMe(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError('Utilisateur introuvable', 401);
    }

    return sanitizeUser(user);
  }
}

export default new AuthService();
