import secteurRepository from '../Repositories/SecteurRepository.js';

class SecteurService {
  async getSecteurs(actif) {
    const filter = {};

    if (actif === 'true') {
      filter.actif = true;
    } else if (actif === 'false') {
      filter.actif = false;
    }

    return secteurRepository.findAll(filter);
  }
}

export default new SecteurService();
