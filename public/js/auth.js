import { api, clearToken, getToken, setToken } from './api.js';
import { esAdmin, esSupervisor, state } from './state.js';
import { escapeHtml, notificar } from './utils.js';

const dialogo = document.getElementById('loginDialog');
const formulario = document.getElementById('loginForm');
const errorBox = document.getElementById('loginError');
const areaSesion = document.getElementById('sesion');
let onChange = () => {};

const ICONOS = {
  acceso: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="9" cy="8" r="3.2"></circle>
    <path d="M3.5 19a5.5 5.5 0 0 1 11 0"></path>
    <circle cx="17.4" cy="14.2" r="2.4"></circle>
    <path d="m19.1 15.9 2 2m-1.7-4.1 1.2-1.2"></path>
  </svg>`,
  panel: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.5"></rect>
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.5"></rect>
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.5"></rect>
    <rect x="13.5" y="13.5" width="7" height="7" rx="1.5"></rect>
  </svg>`,
  salir: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M10 4.5H5.5v15H10"></path>
    <path d="M14.5 8.5 18 12l-3.5 3.5"></path>
    <path d="M18 12H9"></path>
  </svg>`,
};

const decodificarToken = (token) => {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      Array.from(atob(payload), (caracter) => `%${caracter.charCodeAt(0).toString(16).padStart(2, '0')}`).join(''),
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
};

export const restaurarSesion = () => {
  const token = getToken();
  if (!token) return null;
  const datos = decodificarToken(token);
  if (!datos || !datos.id || (datos.exp && datos.exp * 1000 < Date.now())) {
    clearToken();
    return null;
  }
  return { id: datos.id, nombre: datos.nombre, rol: datos.rol };
};

const abrirLogin = () => {
  errorBox.hidden = true;
  formulario.reset();
  dialogo.showModal();
};

const cerrarSesion = () => {
  clearToken();
  state.user = null;
  sincronizarSesion();
  onChange();
  notificar('Sesión cerrada');
};

export const sincronizarSesion = () => {
  if (!state.user) {
    areaSesion.innerHTML = `<button type="button" class="btn-icono" id="btnLogin" aria-label="Acceso personal" title="Acceso personal">${ICONOS.acceso}</button>`;
    areaSesion.querySelector('#btnLogin').addEventListener('click', abrirLogin);
    return;
  }

  const nombre = escapeHtml(state.user.nombre);
  const rol = escapeHtml(state.user.rol);
  const etiquetaSalida = `Cerrar sesión de ${nombre} (${rol})`;
  const panel = esAdmin() || esSupervisor()
    ? `<button type="button" class="btn-icono" id="btnPanel" aria-label="Panel operativo" title="Panel operativo">${ICONOS.panel}</button>`
    : '';

  areaSesion.innerHTML = `${panel}
    <button type="button" class="btn-icono" id="btnLogout" aria-label="${etiquetaSalida}" title="${etiquetaSalida}">${ICONOS.salir}</button>`;
  areaSesion.querySelector('#btnLogout').addEventListener('click', cerrarSesion);
};

export const initAuth = ({ onChange: callback } = {}) => {
  onChange = callback ?? (() => {});
  sincronizarSesion();

  document.getElementById('btnCerrarLogin').addEventListener('click', () => dialogo.close());
  dialogo.addEventListener('click', (evento) => {
    if (evento.target === dialogo) dialogo.close();
  });

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const datos = new FormData(formulario);
    const boton = formulario.querySelector('button[type="submit"]');
    boton.disabled = true;
    errorBox.hidden = true;

    try {
      const respuesta = await api.login(datos.get('email'), datos.get('password'));
      setToken(respuesta.token);
      state.user = respuesta.usuario;
      sincronizarSesion();
      dialogo.close();
      onChange();
      notificar(`Bienvenido, ${respuesta.usuario.nombre}`);
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.hidden = false;
    } finally {
      boton.disabled = false;
    }
  });
};
