import secteurService from '../services/secteurService.js';

class SecteurController {
  async getSecteurs(req, res) {
    const secteurs = await secteurService.getSecteurs(req.query.actif);
    res.status(200).json(secteurs);
  }
}

export default new SecteurController();
