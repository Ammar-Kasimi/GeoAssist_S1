import statistiqueRepository from '../Repositories/StatistiqueRepository.js';
import { AppError } from '../utils/AppError.js';

class StatistiqueService {
  parseDate(value, errorMessage) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new AppError(errorMessage, 400);
    }
    return date;
  }

  async getStatsBySecteur(clientId, query = {}) {
    let dateDebut = null;
    let dateFin = null;

    if (query.dateDebut) {
      dateDebut = this.parseDate(query.dateDebut, 'Date de début invalide');
    }

    if (query.dateFin) {
      dateFin = this.parseDate(query.dateFin, 'Date de fin invalide');
      if (!query.dateFin.includes('T')) {
        dateFin.setUTCHours(23, 59, 59, 999);
      }
    }

    if (dateDebut && dateFin && dateDebut > dateFin) {
      throw new AppError(
        'La date de début doit être antérieure à la date de fin',
        400
      );
    }

    return statistiqueRepository.getClientStatsBySecteur(
      clientId,
      dateDebut,
      dateFin
    );
  }
}

export default new StatistiqueService();
