import { HttpError } from '../utils/httpError.js';

export const notFound = (req, res) => res.status(404).json({ error: 'Ruta no encontrada' });

export const errorHandler = (error, req, res, next) => {
  if (error instanceof HttpError) {
    return res.status(error.status).json({
      error: error.message,
      ...(error.details ? { details: error.details } : {}),
    });
  }
  if (Number.isInteger(error?.status) && error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: error.message });
  }
  if (error?.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'El registro ya existe' });
  }
  if (error?.code === 'ER_NO_REFERENCED_ROW_2' || error?.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(400).json({ error: 'La operación viola una referencia de clave foránea' });
  }
  if (error?.code === 'ER_CHECK_CONSTRAINT_VIOLATED' || error?.code === 'ER_DATA_TOO_LONG') {
    return res.status(400).json({ error: 'Datos no válidos' });
  }
  console.error(error);
  return res.status(500).json({ error: 'Error interno del servidor' });
};
