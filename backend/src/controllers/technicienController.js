import technicienService from '../services/technicienService.js';

class TechnicienController {
  async updateDisponibilite(req, res) {
    const technicien = await technicienService.updateDisponibilite(
      req.user.id,
      req.body.disponibilite
    );
    res.status(200).json(technicien);
  }

  async updatePosition(req, res) {
    const technicien = await technicienService.updatePosition(
      req.user.id,
      req.body.localisation
    );
    res.status(200).json(technicien);
  }
}

export default new TechnicienController();
