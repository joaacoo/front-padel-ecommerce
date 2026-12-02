import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Boton from '../../../components/ui/Boton'
import { Cargando, MensajeError } from '../../../components/ui/Estado'
import { RUTAS } from '../../../routes/rutas'
import {
  actualizarProducto,
  crearProducto,
  obtenerCategorias,
  obtenerProductoPorId,
  subirImagen,
} from '../../../services/productoService'
import './PublicarProducto.css'

/*
 * Publicar / editar producto (solo ADMIN).
 * Rutas: /admin/productos/nuevo          → modo creación (no hay id)
 *        /admin/productos/:id/editar     → modo edición  (hay id)
 */

// Valores iniciales del formulario. Todo es texto porque así lo devuelven los <input>.
const FORMULARIO_VACIO = {
  nombre: '',
  descripcion: '',
  precio: '',
  stock: '',
  categoria: '',
  imagenUrl: '',
}

// El backend solo devuelve las categorías que ya tienen productos. Con la base vacía
// no habría ninguna, así que siempre ofrecemos estas y les sumamos las que vengan del back.
const CATEGORIAS_BASE = ['Paletas', 'Pelotas', 'Calzado', 'Bolsos', 'Accesorios', 'Indumentaria']

// Devuelve un objeto { campo: 'mensaje' } con los errores. Si está vacío, el formulario es válido.
function validar(datos, archivoImagen) {
  const errores = {}
  if (datos.nombre.trim() === '') errores.nombre = 'El nombre es obligatorio.'
  if (datos.descripcion.trim() === '') errores.descripcion = 'La descripción es obligatoria.'

  if (datos.precio === '') errores.precio = 'El precio es obligatorio.'
  else if (Number(datos.precio) <= 0) errores.precio = 'El precio debe ser mayor a 0.'

  if (datos.stock === '') errores.stock = 'El stock es obligatorio.'
  else if (!Number.isInteger(Number(datos.stock)) || Number(datos.stock) < 0) {
    errores.stock = 'El stock debe ser un número entero mayor o igual a 0.'
  }

  if (datos.categoria === '') errores.categoria = 'Elegí una categoría.'
  if (!archivoImagen && datos.imagenUrl.trim() === '') errores.imagen = 'La imagen es obligatoria.'
  return errores
}

export default function PublicarProducto() {
  const { id } = useParams()
  const esEdicion = id !== undefined
  const navigate = useNavigate()

  const [datos, setDatos] = useState(FORMULARIO_VACIO)
  const [archivoImagen, setArchivoImagen] = useState(null)
  const [vistaPrevia, setVistaPrevia] = useState('')
  const [categorias, setCategorias] = useState([])
  const [errores, setErrores] = useState({})
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [errorGuardar, setErrorGuardar] = useState(null)

  // Al entrar (y cada vez que cambia el id): traer categorías y, si estamos editando, el producto.
  useEffect(() => {
    let montado = true
    const pedidoProducto = id !== undefined ? obtenerProductoPorId(id) : Promise.resolve(null)

    Promise.all([obtenerCategorias(), pedidoProducto])
      .then(([listaCategorias, producto]) => {
        if (!montado) return
        // Juntamos las base con las del back, sin repetidas (Set) y sin "Todas",
        // que es solo un filtro del catálogo, no una categoría real.
        const todas = new Set([...CATEGORIAS_BASE, ...listaCategorias])
        todas.delete('Todas')
        setCategorias([...todas])
        if (producto) {
          setDatos({
            nombre: producto.nombre ?? '',
            descripcion: producto.descripcion ?? '',
            precio: String(producto.precio ?? ''),
            stock: String(producto.stock ?? ''),
            categoria: producto.categoria ?? '',
            imagenUrl: producto.imagenUrl ?? '',
          })
          setVistaPrevia(producto.imagenUrl ?? '')
        } else {
          setDatos(FORMULARIO_VACIO)
          setVistaPrevia('')
        }
      })
      .catch((err) => {
        if (montado) setErrorCarga(err.message || 'No se pudieron cargar los datos.')
      })
      .finally(() => { if (montado) setCargando(false) })

    return () => { montado = false }
  }, [id])

  // Libera la URL temporal de vista previa cuando cambia o se desmonta el componente.
  useEffect(() => {
    return () => {
      if (vistaPrevia.startsWith('blob:')) {
        URL.revokeObjectURL(vistaPrevia)
      }
    }
  }, [vistaPrevia])

  // Un solo manejador para todos los campos: usa el atributo "name" del input.
  const manejarCambio = (evento) => {
    const { name, value } = evento.target
    setDatos((anteriores) => ({ ...anteriores, [name]: value }))
  }

  const manejarArchivo = (evento) => {
    const archivo = evento.target.files?.[0] || null
    setArchivoImagen(archivo)
    setVistaPrevia(archivo ? URL.createObjectURL(archivo) : datos.imagenUrl)
  }

  const manejarEnviar = async (evento) => {
    evento.preventDefault()
    if (guardando) return

    const nuevosErrores = validar(datos, archivoImagen)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    setGuardando(true)
    setErrorGuardar(null)
    try {
      let imagenUrlFinal = datos.imagenUrl.trim()
      if (archivoImagen) {
        imagenUrlFinal = await subirImagen(archivoImagen)
      }

      // Lo que espera el backend (ProductoRequest): precio y stock como números.
      const producto = {
        nombre: datos.nombre.trim(),
        descripcion: datos.descripcion.trim(),
        precio: Number(datos.precio),
        stock: Number(datos.stock),
        categoria: datos.categoria,
        imagenUrl: imagenUrlFinal,
      }

      if (esEdicion) {
        await actualizarProducto(id, producto)
      } else {
        await crearProducto(producto)
      }
      navigate(RUTAS.MIS_PRODUCTOS)
    } catch (err) {
      setErrorGuardar(err.message || 'No se pudo guardar el producto. Intentá nuevamente.')
      setGuardando(false)
    }
  }

  const titulo = esEdicion ? 'Editar producto' : 'Publicar producto'

  return (
    <section className="publicar-producto contenedor" aria-labelledby="publicar-producto-titulo">
      <header className="publicar-producto__encabezado">
        <span className="publicar-producto__etiqueta">Admin</span>
        <h1 id="publicar-producto-titulo">{titulo}</h1>
      </header>

      {cargando && <Cargando texto="Cargando…" />}

      {errorCarga && (
        <div>
          <MensajeError mensaje={errorCarga} />
          <Boton variante="secundario" onClick={() => navigate(RUTAS.MIS_PRODUCTOS)}>
            Volver a mis productos
          </Boton>
        </div>
      )}

      {!cargando && !errorCarga && (
        <form className="publicar-producto__formulario" onSubmit={manejarEnviar} noValidate>
          <div className="publicar-producto__campos">
            <div className="campo">
              <label htmlFor="nombre">Nombre <span className="obligatorio">*</span></label>
              <input id="nombre" name="nombre" type="text" value={datos.nombre}
                onChange={manejarCambio} aria-invalid={!!errores.nombre} />
              {errores.nombre && <span className="publicar-producto__error">{errores.nombre}</span>}
            </div>

            <div className="campo">
              <label htmlFor="descripcion">Descripción <span className="obligatorio">*</span></label>
              <textarea id="descripcion" name="descripcion" rows={4} value={datos.descripcion}
                onChange={manejarCambio} aria-invalid={!!errores.descripcion} />
              {errores.descripcion && <span className="publicar-producto__error">{errores.descripcion}</span>}
            </div>

            <div className="publicar-producto__fila">
              <div className="campo">
                <label htmlFor="precio">Precio <span className="obligatorio">*</span></label>
                <input id="precio" name="precio" type="number" min="0" step="0.01" value={datos.precio}
                  onChange={manejarCambio} aria-invalid={!!errores.precio} />
                {errores.precio && <span className="publicar-producto__error">{errores.precio}</span>}
              </div>

              <div className="campo">
                <label htmlFor="stock">Stock <span className="obligatorio">*</span></label>
                <input id="stock" name="stock" type="number" min="0" step="1" value={datos.stock}
                  onChange={manejarCambio} aria-invalid={!!errores.stock} />
                {errores.stock && <span className="publicar-producto__error">{errores.stock}</span>}
              </div>
            </div>

            <div className="campo">
              <label htmlFor="categoria">Categoría <span className="obligatorio">*</span></label>
              <select id="categoria" name="categoria" value={datos.categoria}
                onChange={manejarCambio} aria-invalid={!!errores.categoria}>
                <option value="">Elegí una categoría</option>
                {categorias.map((categoria) => (
                  <option key={categoria} value={categoria}>{categoria}</option>
                ))}
              </select>
              {errores.categoria && <span className="publicar-producto__error">{errores.categoria}</span>}
            </div>

            <div className="campo">
              <label htmlFor="imagen">Imagen del producto <span className="obligatorio">*</span></label>
              <input id="imagen" name="imagen" type="file"
                accept="image/jpeg,image/png,image/webp" onChange={manejarArchivo}
                aria-invalid={!!errores.imagen} />
              {errores.imagen && <span className="publicar-producto__error">{errores.imagen}</span>}
            </div>
          </div>

          <div className="publicar-producto__vista-previa">
            <span className="publicar-producto__vista-previa-titulo">Vista previa</span>
            <div className="publicar-producto__imagen">
              {vistaPrevia ? (
                <img src={vistaPrevia} alt={datos.nombre || 'Vista previa del producto'} />
              ) : <span>Sin imagen</span>}
            </div>
          </div>

          <div className="publicar-producto__pie">
            {errorGuardar && <MensajeError mensaje={errorGuardar} />}
            <div className="publicar-producto__acciones">
              <Boton variante="secundario" onClick={() => navigate(RUTAS.MIS_PRODUCTOS)} disabled={guardando}>
                Cancelar
              </Boton>
              <Boton type="submit" disabled={guardando}>
                {guardando ? 'Guardando…' : esEdicion ? 'Guardar cambios' : 'Publicar producto'}
              </Boton>
            </div>
          </div>
        </form>
      )}
    </section>
  )
}
