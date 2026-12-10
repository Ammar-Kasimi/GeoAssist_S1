import mongoose from 'mongoose';
import { pointSchema } from './pointSchema.js';

const SiteSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: true,
      trim: true,
    },
    adresse: {
      type: String,
      required: true,
      trim: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Secteur',
      required: true,
    },
    localisation: {
      type: pointSchema,
      required: true,
    },
  },
  { timestamps: true }
);

SiteSchema.index({ client: 1 });

export default mongoose.model('Site', SiteSchema);
