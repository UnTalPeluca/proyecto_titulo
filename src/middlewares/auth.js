import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { httpError } from '../utils/httpError.js';

export function authenticate(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(httpError(401, 'Se requiere un token Bearer'));
  }

  try {
    const payload = jwt.verify(token, config.jwt.secret);
    req.user = { id: payload.id, nombre: payload.nombre, rol: payload.rol };
    return next();
  } catch {
    return next(httpError(401, 'Token inválido o expirado'));
  }
}
