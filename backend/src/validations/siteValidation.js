import Joi from 'joi';
import { geoJsonPointSchema } from './geoJsonValidation.js';

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

export const createSiteSchema = Joi.object({
  nom: Joi.string().trim().min(2).max(120).required(),
  adresse: Joi.string().trim().min(3).max(250).required(),
  secteur: Joi.string().pattern(objectIdPattern).required(),
  localisation: geoJsonPointSchema.required(),
});

export const updateSiteSchema = Joi.object({
  nom: Joi.string().trim().min(2).max(120),
  adresse: Joi.string().trim().min(3).max(250),
  secteur: Joi.string().pattern(objectIdPattern),
  localisation: geoJsonPointSchema,
}).min(1);
