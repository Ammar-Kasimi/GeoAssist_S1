import statistiqueService from '../services/statistiqueService.js';

class StatistiqueController {
  async getStatsBySecteur(req, res) {
    const stats = await statistiqueService.getStatsBySecteur(
      req.user.id,
      req.query
    );
    res.status(200).json(stats);
  }
}

export default new StatistiqueController();
