import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { RUTAS } from '../routes/rutas'

export default function AuthStatus() {
  const usuario = useSelector(
    (state) => state.auth.usuario
  )

  const estaAutenticado = useSelector(
    (state) => state.auth.estaAutenticado
  )

  if (!estaAutenticado || !usuario) {
    return (
      <div className="auth-status">
        <Link to={RUTAS.LOGIN}>
          Iniciar sesión
        </Link>

        <Link
          to={RUTAS.REGISTRO}
          className="btn btn-primary btn-small"
        >
          Registrarse
        </Link>
      </div>
    )
  }

  return (
    <div className="auth-status">
      <Link
        to={RUTAS.PERFIL}
        className="auth-status__perfil-link"
      >
        Hola, {usuario.nombre}
      </Link>
    </div>
  )
}