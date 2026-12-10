import mongoose from 'mongoose';
import Intervention from '../models/Intervention.js';

class StatistiqueRepository {
  getClientStatsBySecteur(clientId, dateDebut, dateFin) {
    const matchStage = {
      client: new mongoose.Types.ObjectId(clientId),
    };

    if (dateDebut || dateFin) {
      matchStage.dateCreation = {};
      if (dateDebut) matchStage.dateCreation.$gte = dateDebut;
      if (dateFin) matchStage.dateCreation.$lte = dateFin;
    }

    return Intervention.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$secteur',
          totalInterventions: { $sum: 1 },
          interventionsTerminees: {
            $sum: {
              $cond: [{ $eq: ['$statut', 'terminee'] }, 1, 0],
            },
          },
          delaiMoyenMinutes: {
            $avg: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$statut', 'terminee'] },
                    { $ne: ['$dateCloture', null] },
                  ],
                },
                {
                  $divide: [
                    { $subtract: ['$dateCloture', '$dateCreation'] },
                    60000,
                  ],
                },
                null,
              ],
            },
          },
        },
      },
      {
        $lookup: {
          from: 'secteurs',
          localField: '_id',
          foreignField: '_id',
          as: 'secteur',
        },
      },
      { $unwind: '$secteur' },
      {
        $project: {
          _id: 0,
          secteur: {
            _id: '$secteur._id',
            code: '$secteur.code',
            libelle: '$secteur.libelle',
            actif: '$secteur.actif',
          },
          totalInterventions: 1,
          interventionsTerminees: 1,
          delaiMoyenMinutes: {
            $cond: [
              { $eq: ['$delaiMoyenMinutes', null] },
              null,
              { $round: ['$delaiMoyenMinutes', 2] },
            ],
          },
        },
      },
      { $sort: { 'secteur.libelle': 1 } },
    ]);
  }
}

export default new StatistiqueRepository();
