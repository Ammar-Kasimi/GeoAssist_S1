import interventionRepository from '../Repositories/InterventionRepository.js';
import siteRepository from '../Repositories/SiteRepository.js';
import userRepository from '../Repositories/UserRepository.js';
import { AppError } from '../utils/AppError.js';

const ALLOWED_TRANSITIONS = {
  affectee: 'en_cours',
  en_cours: 'terminee',
};

class InterventionService {
  checkParticipantAccess(intervention, user) {
    if (user.role === 'client') {
      if (intervention.client._id.toString() !== user.id.toString()) {
        throw new AppError('Accès interdit à cette intervention', 403);
      }
      return;
    }

    this.checkAssignedTechnicien(intervention, user.id);
  }

  checkAssignedTechnicien(intervention, technicienId) {
    if (
      !intervention.technicien ||
      intervention.technicien._id.toString() !== technicienId.toString()
    ) {
      throw new AppError('Accès interdit à cette intervention', 403);
    }
  }

  validateStatusTransition(currentStatut, targetStatut) {
    if (ALLOWED_TRANSITIONS[currentStatut] !== targetStatut) {
      throw new AppError('Transition de statut invalide', 409);
    }
  }

  parseRayon(rayon) {
    const value = Number(rayon);
    if (Number.isNaN(value) || value < 0.1 || value > 50) {
      throw new AppError('Le rayon doit être compris entre 0.1 et 50 km', 400);
    }
    return value;
  }

  checkTechnicienEligibility(technicien, hasActiveMission) {
    if (!technicien) {
      throw new AppError('Technicien introuvable', 404);
    }

    if (!technicien.disponibilite) {
      throw new AppError('Vous devez être disponible pour cette action', 409);
    }

    if (!technicien.localisation || !technicien.localisation.coordinates) {
      throw new AppError('Vous devez enregistrer votre position', 400);
    }

    if (hasActiveMission) {
      throw new AppError('Vous avez déjà une mission active', 409);
    }
  }

  buildClaimUpdate(technicienId, now = new Date()) {
    return {
      $set: {
        statut: 'affectee',
        technicien: technicienId,
      },
      $push: {
        historique: {
          statut: 'affectee',
          acteur: technicienId,
          date: now,
        },
      },
    };
  }

  async showInterventions(user, query = {}) {
    const filter =
      user.role === 'client'
        ? { client: user.id }
        : { technicien: user.id };

    if (query.statut) {
      filter.statut = query.statut;
    }

    if (query.secteur) {
      filter.secteur = query.secteur;
    }

    return interventionRepository.findAll(filter);
  }

  async getInterventionById(interventionId, user) {
    const intervention = await interventionRepository.findById(interventionId);
    if (!intervention) {
      throw new AppError('Intervention introuvable', 404);
    }

    this.checkParticipantAccess(intervention, user);

    return intervention;
  }

  async createIntervention(data, clientId) {
    const site = await siteRepository.findById(data.site);
    if (!site) {
      throw new AppError('Site introuvable', 404);
    }

    if (site.client.toString() !== clientId.toString()) {
      throw new AppError('Accès interdit à ce site', 403);
    }

    if (!site.secteur || !site.secteur.actif) {
      throw new AppError('Secteur inactif', 400);
    }

    const now = new Date();

    const intervention = await interventionRepository.create({
      titre: data.titre,
      description: data.description,
      client: clientId,
      site: site._id,
      secteur: site.secteur._id,
      localisation: site.localisation,
      statut: 'a_prendre_en_charge',
      dateCreation: now,
      historique: [
        {
          statut: 'a_prendre_en_charge',
          acteur: clientId,
          date: now,
        },
      ],
    });

    return interventionRepository.findById(intervention._id);
  }

  async getNearbyInterventions(technicienId, rayon) {
    const rayonKm = this.parseRayon(rayon);
    const technicien = await userRepository.findById(technicienId);
    const hasActiveMission = Boolean(
      await interventionRepository.hasActiveMission(technicienId)
    );

    this.checkTechnicienEligibility(technicien, hasActiveMission);

    return interventionRepository.findNearby(
      technicien.localisation.coordinates,
      rayonKm
    );
  }

  async claimIntervention(interventionId, rayon, technicienId) {
    const rayonKm = this.parseRayon(rayon);
    const technicien = await userRepository.findById(technicienId);
    const hasActiveMission = Boolean(
      await interventionRepository.hasActiveMission(technicienId)
    );

    this.checkTechnicienEligibility(technicien, hasActiveMission);

    const intervention = await interventionRepository.findById(interventionId);
    if (!intervention) {
      throw new AppError('Intervention introuvable', 404);
    }

    if (intervention.statut !== 'a_prendre_en_charge') {
      throw new AppError('Cette intervention a déjà été prise en charge', 409);
    }

    const inRange = await interventionRepository.isWithinRadius(
      interventionId,
      technicien.localisation.coordinates,
      rayonKm
    );

    if (!inRange) {
      throw new AppError('Cette intervention est hors du rayon choisi', 400);
    }

    const update = this.buildClaimUpdate(technicienId);
    let claimed;

    try {
      claimed = await interventionRepository.claimAtomically(
        interventionId,
        update
      );
    } catch (error) {
      if (error.code === 11000) {
        throw new AppError('Vous avez déjà une mission active', 409);
      }
      throw error;
    }

    if (!claimed) {
      throw new AppError('Cette intervention a déjà été prise en charge', 409);
    }

    return claimed;
  }

  async updateStatut(interventionId, targetStatut, technicienId) {
    const intervention = await interventionRepository.findById(interventionId);
    if (!intervention) {
      throw new AppError('Intervention introuvable', 404);
    }

    this.checkAssignedTechnicien(intervention, technicienId);
    this.validateStatusTransition(intervention.statut, targetStatut);

    const now = new Date();
    const fieldsToSet = { statut: targetStatut };
    if (targetStatut === 'terminee') {
      fieldsToSet.dateCloture = now;
    }

    const update = {
      $set: fieldsToSet,
      $push: {
        historique: {
          statut: targetStatut,
          acteur: technicienId,
          date: now,
        },
      },
    };

    return interventionRepository.updateById(interventionId, update);
  }

  async addNote(interventionId, texte, user) {
    const intervention = await interventionRepository.findById(interventionId);
    if (!intervention) {
      throw new AppError('Intervention introuvable', 404);
    }

    this.checkParticipantAccess(intervention, user);

    if (intervention.statut === 'terminee') {
      throw new AppError(
        "Impossible d'ajouter une note sur une intervention clôturée",
        409
      );
    }

    const update = {
      $push: {
        notes: {
          texte,
          auteur: user.id,
          date: new Date(),
        },
      },
    };

    return interventionRepository.updateById(interventionId, update);
  }
}

export default new InterventionService();
