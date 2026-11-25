import * as service from '../services/auth.service.js';
import { httpError } from '../utils/httpError.js';
import { parseString } from '../utils/validation.js';

export const login = async (req, res) => {
  const email = parseString(req.body?.email, 'email', 150);
  const password = parseString(req.body?.password, 'password');
  if (!email.includes('@')) throw httpError(400, 'El email no es válido');
  res.json(await service.login({ email, password }));
};
