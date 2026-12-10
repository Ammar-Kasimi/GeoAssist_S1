import mongoose from 'mongoose';
import Intervention from '../models/Intervention.js';

class InterventionRepository {
  findAll(filter) {
    return Intervention.find(filter)
      .populate('site', 'nom adresse localisation')
      .populate('secteur', 'code libelle actif')
      .populate('client', 'nom email')
      .populate('technicien', 'nom email')
      .sort({ dateCreation: -1 });
  }

  findById(id) {
    return Intervention.findById(id)
      .populate('site', 'nom adresse localisation')
      .populate('secteur', 'code libelle actif')
      .populate('client', 'nom email')
      .populate('technicien', 'nom email')
      .populate('historique.acteur', 'nom email role')
      .populate('notes.auteur', 'nom email role');
  }

  create(data) {
    return Intervention.create(data);
  }

  updateById(id, update) {
    return Intervention.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    })
      .populate('site', 'nom adresse localisation')
      .populate('secteur', 'code libelle actif')
      .populate('client', 'nom email')
      .populate('technicien', 'nom email')
      .populate('historique.acteur', 'nom email role')
      .populate('notes.auteur', 'nom email role');
  }

  hasActiveMission(technicienId) {
    return Intervention.exists({
      technicien: technicienId,
      statut: { $in: ['affectee', 'en_cours'] },
    });
  }

  findNearby(coordinates, rayonKm) {
    return Intervention.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates },
          distanceField: 'distanceMetres',
          maxDistance: rayonKm * 1000,
          spherical: true,
          query: { statut: 'a_prendre_en_charge' },
        },
      },
      { $limit: 5 },
      {
        $lookup: {
          from: 'sites',
          localField: 'site',
          foreignField: '_id',
          as: 'site',
        },
      },
      { $unwind: '$site' },
      {
        $lookup: {
          from: 'secteurs',
          localField: 'secteur',
          foreignField: '_id',
          as: 'secteur',
        },
      },
      { $unwind: '$secteur' },
      {
        $project: {
          _id: 1,
          titre: 1,
          localisation: 1,
          site: {
            _id: '$site._id',
            nom: '$site.nom',
          },
          secteur: {
            _id: '$secteur._id',
            code: '$secteur.code',
            libelle: '$secteur.libelle',
          },
          distanceKm: {
            $round: [{ $divide: ['$distanceMetres', 1000] }, 2],
          },
        },
      },
    ]);
  }

  async isWithinRadius(interventionId, coordinates, rayonKm) {
    const results = await Intervention.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates },
          distanceField: 'distanceMetres',
          maxDistance: rayonKm * 1000,
          spherical: true,
          query: { _id: new mongoose.Types.ObjectId(interventionId) },
        },
      },
      { $limit: 1 },
      { $project: { _id: 1 } },
    ]);

    return results.length > 0;
  }

  claimAtomically(id, update) {
    return Intervention.findOneAndUpdate(
      { _id: id, statut: 'a_prendre_en_charge', technicien: null },
      update,
      { new: true, runValidators: true }
    )
      .populate('site', 'nom adresse localisation')
      .populate('secteur', 'code libelle actif')
      .populate('client', 'nom email')
      .populate('technicien', 'nom email')
      .populate('historique.acteur', 'nom email role')
      .populate('notes.auteur', 'nom email role');
  }
}

export default new InterventionRepository();
