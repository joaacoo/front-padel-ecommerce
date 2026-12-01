import { API_URL, pedir, USAR_MOCKS } from './api'

/**
 * Servicio de productos (Persona 2).
 * Consume los endpoints definidos en el contrato de API (sección 4).
 */

// Obtiene todos los productos (ordenados por defecto A-Z según backend)
export const obtenerProductos = () =>
  pedir({ mock: 'products.json', ruta: '/api/productos' })

// El backend identifica al administrador mediante la cookie de sesión.
export const obtenerMisProductos = () =>
  pedir({ mock: 'mis-productos.json', ruta: '/api/productos/mis-productos' })

export const eliminarProducto = (id) =>
  pedir({ mock: 'vacio.json', ruta: `/api/productos/${id}`, metodo: 'DELETE' })

// Obtiene la lista de categorías disponibles
export const obtenerCategorias = () =>
  pedir({ mock: 'categorias.json', ruta: '/api/productos/categorias' })

// Obtiene los productos filtrados por una categoría específica
export const obtenerProductosPorCategoria = (categoria) =>
  pedir({
    mock: 'products.json',
    ruta: `/api/productos/categoria/${encodeURIComponent(categoria)}`,
  })

// Obtiene un producto por su ID (usado también por el detalle)

export const obtenerProductoPorId = async (id) => {
  if (USAR_MOCKS) {
    const productos = await pedir({
      mock: 'products.json',
      ruta: '/api/productos'
    })

    const producto = productos.find(
      (p) => p.id === Number(id)
    )

    if (!producto) {
      throw new Error('Producto no encontrado')
    }

    return producto
  }

  return pedir({
    ruta: `/api/productos/${id}`
  })
}

// Crea un producto nuevo (solo ADMIN). El backend lo asocia al admin de la sesión.
export const crearProducto = (datos) =>
  pedir({ mock: 'vacio.json', ruta: '/api/productos', metodo: 'POST', cuerpo: datos })

// Modifica un producto existente del admin (solo ADMIN).
export const actualizarProducto = (id, datos) =>
  pedir({ mock: 'vacio.json', ruta: `/api/productos/${id}`, metodo: 'PUT', cuerpo: datos })

// Sube una imagen al servidor (solo ADMIN) y devuelve su URL pública.
export const subirImagen = async (archivo) => {
  if (USAR_MOCKS) {
    return URL.createObjectURL(archivo)
  }

  const formData = new FormData()
  formData.append('archivo', archivo)

  const respuesta = await fetch(`${API_URL}/api/imagenes`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  })

  const datos = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) {
    throw new Error(datos.error || 'No se pudo subir la imagen.')
  }

  return datos.imagenUrl
}
