import Joi from 'joi';
import { geoJsonPointSchema } from './geoJsonValidation.js';

export const updateDisponibiliteSchema = Joi.object({
  disponibilite: Joi.boolean().required(),
});

export const updatePositionSchema = Joi.object({
  localisation: geoJsonPointSchema.required(),
});
