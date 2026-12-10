import userRepository from '../Repositories/UserRepository.js';
import { AppError } from '../utils/AppError.js';

const sanitizeUser = (user) => {
  const userObj = user.toObject();
  delete userObj.motDePasse;
  return userObj;
};

class TechnicienService {
  async updateDisponibilite(technicienId, disponibilite) {
    const user = await userRepository.updateById(technicienId, { disponibilite });
    if (!user) {
      throw new AppError('Technicien introuvable', 404);
    }

    return sanitizeUser(user);
  }

  async updatePosition(technicienId, localisation) {
    const user = await userRepository.updateById(technicienId, {
      localisation,
      dateMiseAJourPosition: new Date(),
    });
    if (!user) {
      throw new AppError('Technicien introuvable', 404);
    }

    return sanitizeUser(user);
  }
}

export default new TechnicienService();
