import siteRepository from '../Repositories/SiteRepository.js';
import secteurRepository from '../Repositories/SecteurRepository.js';
import Intervention from '../models/Intervention.js';
import { AppError } from '../utils/AppError.js';

class SiteService {
  async checkActiveSecteur(secteurId) {
    const secteur = await secteurRepository.findById(secteurId);
    if (!secteur || !secteur.actif) {
      throw new AppError('Secteur invalide ou inactif', 400);
    }
  }

  async getMySites(clientId) {
    return siteRepository.findByClient(clientId);
  }

  async createSite(siteData, clientId) {
    await this.checkActiveSecteur(siteData.secteur);

    const site = await siteRepository.create({
      nom: siteData.nom,
      adresse: siteData.adresse,
      secteur: siteData.secteur,
      localisation: siteData.localisation,
      client: clientId,
    });

    return siteRepository.findById(site._id);
  }

  async updateSite(siteId, updates, clientId) {
    const site = await siteRepository.findById(siteId);
    if (!site) {
      throw new AppError('Site introuvable', 404);
    }

    if (site.client.toString() !== clientId.toString()) {
      throw new AppError('Accès interdit à ce site', 403);
    }

    const wantsToChangeProtectedFields =
      updates.secteur !== undefined || updates.localisation !== undefined;

    if (wantsToChangeProtectedFields) {
      const hasIntervention = await Intervention.exists({ site: site._id });
      if (hasIntervention) {
        throw new AppError(
          'Le secteur et la position ne peuvent plus être modifiés après un premier signalement',
          409
        );
      }
    }

    if (updates.secteur !== undefined) {
      await this.checkActiveSecteur(updates.secteur);
    }

    return siteRepository.updateById(siteId, updates);
  }
}

export default new SiteService();
