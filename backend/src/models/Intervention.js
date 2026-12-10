import mongoose from 'mongoose';
import { pointSchema } from './pointSchema.js';

const STATUTS = ['a_prendre_en_charge', 'affectee', 'en_cours', 'terminee'];

const historiqueSchema = new mongoose.Schema(
  {
    statut: {
      type: String,
      enum: STATUTS,
      required: true,
    },
    acteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const noteSchema = new mongoose.Schema(
  {
    texte: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 1000,
    },
    auteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const InterventionSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Site',
      required: true,
    },
    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Secteur',
      required: true,
    },
    technicien: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    localisation: {
      type: pointSchema,
      required: true,
    },
    statut: {
      type: String,
      enum: STATUTS,
      default: 'a_prendre_en_charge',
    },
    dateCreation: {
      type: Date,
      default: Date.now,
    },
    dateCloture: {
      type: Date,
      default: null,
    },
    historique: {
      type: [historiqueSchema],
      default: [],
    },
    notes: {
      type: [noteSchema],
      default: [],
    },
  },
  { timestamps: true }
);

InterventionSchema.index({ localisation: '2dsphere' });
InterventionSchema.index({ client: 1, dateCreation: -1 });
InterventionSchema.index({ site: 1 });
InterventionSchema.index(
  { technicien: 1 },
  {
    unique: true,
    partialFilterExpression: {
      statut: { $in: ['affectee', 'en_cours'] },
    },
  }
);

export default mongoose.model('Intervention', InterventionSchema);
