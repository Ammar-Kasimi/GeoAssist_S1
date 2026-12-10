import Secteur from '../models/Secteur.js';

class SecteurRepository {
  findAll(filter = {}) {
    return Secteur.find(filter).sort({ libelle: 1 });
  }

  findById(id) {
    return Secteur.findById(id);
  }
}

export default new SecteurRepository();
