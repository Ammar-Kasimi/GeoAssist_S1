import Joi from 'joi';

export const loginSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  motDePasse: Joi.string().min(1).required(),
});
