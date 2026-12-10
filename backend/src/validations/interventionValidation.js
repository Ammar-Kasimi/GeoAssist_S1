import Joi from 'joi';

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

export const createInterventionSchema = Joi.object({
  titre: Joi.string().trim().min(2).max(150).required(),
  description: Joi.string().trim().min(3).max(2000).required(),
  site: Joi.string().pattern(objectIdPattern).required(),
});

export const updateStatutSchema = Joi.object({
  statut: Joi.string().valid('en_cours', 'terminee').required(),
});

export const addNoteSchema = Joi.object({
  texte: Joi.string().trim().min(1).max(1000).required(),
});

export const claimInterventionSchema = Joi.object({
  rayon: Joi.number().min(0.1).max(50).required(),
});
