import interventionService from '../services/interventionService.js';

class InterventionController {
  async showInterventions(req, res) {
    const interventions = await interventionService.showInterventions(
      req.user,
      req.query
    );
    res.status(200).json(interventions);
  }

  async getNearbyInterventions(req, res) {
    const interventions = await interventionService.getNearbyInterventions(
      req.user.id,
      req.query.rayon
    );
    res.status(200).json(interventions);
  }

  async getInterventionById(req, res) {
    const intervention = await interventionService.getInterventionById(
      req.params.id,
      req.user
    );
    res.status(200).json(intervention);
  }

  async createIntervention(req, res) {
    const intervention = await interventionService.createIntervention(
      req.body,
      req.user.id
    );
    res.status(201).json(intervention);
  }

  async claimIntervention(req, res) {
    const intervention = await interventionService.claimIntervention(
      req.params.id,
      req.body.rayon,
      req.user.id
    );
    res.status(200).json(intervention);
  }

  async updateStatut(req, res) {
    const intervention = await interventionService.updateStatut(
      req.params.id,
      req.body.statut,
      req.user.id
    );
    res.status(200).json(intervention);
  }

  async addNote(req, res) {
    const intervention = await interventionService.addNote(
      req.params.id,
      req.body.texte,
      req.user
    );
    res.status(201).json(intervention);
  }
}

export default new InterventionController();
