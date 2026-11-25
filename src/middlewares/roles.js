import { httpError } from '../utils/httpError.js';

const normalizarRol = (rol) => {
  const valor = String(rol ?? '').trim().toLowerCase();
  return valor === 'administrador' ? 'admin' : valor;
};

export const requireRoles = (...roles) => {
  const permitidos = new Set(roles.map(normalizarRol));

  return (req, res, next) => {
    const rol = normalizarRol(req.user?.rol);
    if (!req.user || !rol || !permitidos.has(rol)) {
      return next(httpError(403, 'No tienes permisos para esta operación'));
    }
    return next();
  };
};
