import mongoose from 'mongoose';
import { pointSchema } from './pointSchema.js';

const UserSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    motDePasse: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['client', 'technicien'],
      required: true,
    },
    disponibilite: {
      type: Boolean,
      default: false,
    },
    localisation: {
      type: pointSchema,
      default: undefined,
    },
    dateMiseAJourPosition: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model('User', UserSchema);
