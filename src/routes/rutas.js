/*
 * Todas las URLs de la app en un solo lugar.
 * Regla: nunca escribir una URL a mano en un componente. Usar RUTAS o las funciones de abajo.
 * Así, si una URL cambia, se cambia solo acá.
 */
export const RUTAS = {
  // Públicas
  LOGIN: '/login',
  REGISTRO: '/registro',

  // Con login
  PRODUCTOS: '/',
  PRODUCTO: '/producto/:id',
  CARRITO: '/carrito',
  CHECKOUT: '/checkout',
  MIS_PEDIDOS: '/mis-pedidos',
  PERFIL: '/perfil',

  // Solo ADMIN
  MIS_PRODUCTOS: '/admin/productos',
  PUBLICAR_PRODUCTO: '/admin/productos/nuevo',
  EDITAR_PRODUCTO: '/admin/productos/:id/editar',
}

// Para armar URLs con parámetros: rutaProducto(3) → "/producto/3"
export const rutaProducto = (id) => `/producto/${id}`
export const rutaEditarProducto = (id) => `/admin/productos/${id}/editar`

/*
 * Controla si las rutas privadas requieren sesión iniciada (verificada vía authSlice).
 * En true, RutaProtegida redirige al login si el usuario no está autenticado.
 */
export const PROTEGER_RUTAS = true
