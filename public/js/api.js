const TOKEN_KEY = 'supermercado_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

const request = async (path, { method = 'GET', body, auth = true } = {}) => {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor');
  }

  let data = null;
  if (response.status !== 204) {
    const texto = await response.text();
    if (texto) {
      try {
        data = JSON.parse(texto);
      } catch {
        data = null;
      }
    }
  }

  if (!response.ok) {
    const error = new Error(data?.error ?? `Error ${response.status}`);
    error.status = response.status;
    if (response.status === 401 && token) clearToken();
    throw error;
  }

  return data;
};

export const api = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  listarCategorias: () => request('/categorias'),
  crearCategoria: (datos) => request('/categorias', { method: 'POST', body: datos }),
  actualizarCategoria: (id, datos) => request(`/categorias/${id}`, { method: 'PUT', body: datos }),
  eliminarCategoria: (id) => request(`/categorias/${id}`, { method: 'DELETE' }),
  listarPasillos: () => request('/pasillos'),
  crearPasillo: (datos) => request('/pasillos', { method: 'POST', body: datos }),
  actualizarPasillo: (id, datos) => request(`/pasillos/${id}`, { method: 'PUT', body: datos }),
  eliminarPasillo: (id) => request(`/pasillos/${id}`, { method: 'DELETE' }),
  listarProductos: (q = '') => request(`/productos?q=${encodeURIComponent(q)}&limit=200`),
  obtenerProducto: (id) => request(`/productos/${id}`),
  crearProducto: (datos) => request('/productos', { method: 'POST', body: datos }),
  actualizarProducto: (id, datos) => request(`/productos/${id}`, { method: 'PUT', body: datos }),
  eliminarProducto: (id) => request(`/productos/${id}`, { method: 'DELETE' }),
  actualizarMetrosProducto: (id, metros) => request(`/productos/${id}/metros`, { method: 'PATCH', body: { metros_asignados: metros } }),
  crearUbicacion: (productoId, datos) => request(`/productos/${productoId}/ubicaciones`, { method: 'POST', body: datos }),
  actualizarMetrosTramo: (id, metros) => request(`/tramos/${id}/metros`, { method: 'PATCH', body: { metros } }),
  actualizarUbicacion: (productoId, ubicacionId, datos) => request(`/productos/${productoId}/ubicaciones/${ubicacionId}`, { method: 'PUT', body: datos }),
  eliminarUbicacion: (productoId, ubicacionId) => request(`/productos/${productoId}/ubicaciones/${ubicacionId}`, { method: 'DELETE' }),
  obtenerMapa: () => request('/mapa'),
  listarMonopallets: () => request('/monopallets'),
  guardarMonopallet: (bloque, datos) => request(`/monopallets/${bloque}`, { method: 'PUT', body: datos }),
  quitarMonopallet: (bloque) => request(`/monopallets/${bloque}`, { method: 'DELETE' }),
  ajustarStock: (id, datos) => request(`/stock/${id}`, { method: 'PATCH', body: datos }),
};
