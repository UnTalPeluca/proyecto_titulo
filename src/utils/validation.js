import { httpError } from './httpError.js';

const toNumber = (value, field) => {
  if (value === undefined || value === null || value === '') {
    throw httpError(400, `${field} es obligatorio`);
  }
  const number = Number(value);
  if (!Number.isFinite(number)) {
    throw httpError(400, `${field} debe ser numérico`);
  }
  return number;
};

export const parseId = (value, field = 'id') => {
  const id = toNumber(value, field);
  if (!Number.isInteger(id) || id <= 0) {
    throw httpError(400, `${field} debe ser un entero positivo`);
  }
  return id;
};

export const parseInteger = (value, field) => {
  const number = toNumber(value, field);
  if (!Number.isInteger(number)) {
    throw httpError(400, `${field} debe ser un entero`);
  }
  return number;
};

export const parseNonNegativeInteger = (value, field) => {
  const number = parseInteger(value, field);
  if (number < 0) {
    throw httpError(400, `${field} no puede ser negativo`);
  }
  return number;
};

export const parsePositiveInteger = (value, field) => {
  const number = parseInteger(value, field);
  if (number <= 0) {
    throw httpError(400, `${field} debe ser mayor que 0`);
  }
  return number;
};

export const parseString = (value, field, maxLength) => {
  if (typeof value !== 'string' || !value.trim()) {
    throw httpError(400, `${field} es obligatorio`);
  }
  const text = value.trim();
  if (maxLength && text.length > maxLength) {
    throw httpError(400, `${field} no puede superar los ${maxLength} caracteres`);
  }
  return text;
};

export const parsePrice = (value) => {
  const number = toNumber(value, 'precio');
  if (number < 0) {
    throw httpError(400, 'precio no puede ser negativo');
  }
  return Math.round(number * 100) / 100;
};

export const parseEnum = (value, field, allowed) => {
  if (!allowed.includes(value)) {
    throw httpError(400, `${field} debe ser uno de: ${allowed.join(', ')}`);
  }
  return value;
};
