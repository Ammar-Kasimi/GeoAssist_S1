import siteService from '../services/siteService.js';

class SiteController {
  async getMySites(req, res) {
    const sites = await siteService.getMySites(req.user.id);
    res.status(200).json(sites);
  }

  async createSite(req, res) {
    const site = await siteService.createSite(req.body, req.user.id);
    res.status(201).json(site);
  }

  async updateSite(req, res) {
    const site = await siteService.updateSite(req.params.id, req.body, req.user.id);
    res.status(200).json(site);
  }
}

export default new SiteController();
