import Site from '../models/Site.js';

class SiteRepository {
  findByClient(clientId) {
    return Site.find({ client: clientId })
      .populate('secteur', 'code libelle actif')
      .sort({ createdAt: -1 });
  }

  findById(id) {
    return Site.findById(id).populate('secteur', 'code libelle actif');
  }

  create(data) {
    return Site.create(data);
  }

  updateById(id, data) {
    return Site.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    }).populate('secteur', 'code libelle actif');
  }
}

export default new SiteRepository();
