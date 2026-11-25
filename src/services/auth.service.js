import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import * as usuarios from '../models/usuario.model.js';
import { httpError } from '../utils/httpError.js';

export async function login({ email, password }) {
  const usuario = await usuarios.findByEmail(email.trim().toLowerCase());
  if (!usuario || !(await bcrypt.compare(password, usuario.password_hash))) {
    throw httpError(401, 'Credenciales inválidas');
  }

  const token = jwt.sign(
    { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn },
  );

  return {
    token,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
    },
  };
}
