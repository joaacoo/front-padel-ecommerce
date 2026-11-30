import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logoutThunk } from '../store/slices/authSlice'
import { usuarioService } from '../services/usuarioService'
import { RUTAS } from '../routes/rutas'

const SEXOS = { M: 'Masculino', F: 'Femenino', Otro: 'Otro' }
const ROLES = { USER: 'Usuario', ADMIN: 'Administrador' }

// Los datos base salen de authSlice (estado global). GET /api/usuarios/{id} agrega sexo y fecha de nacimiento.
export default function Profile() {
  const dispatch = useDispatch()
  const usuario = useSelector((state) => state.auth.usuario)
  const navigate = useNavigate()
  const [datosExtra, setDatosExtra] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!usuario?.id) return
    let activo = true
    usuarioService.getById(usuario.id)
      .then((data) => activo && setDatosExtra(data))
      .catch((err) => activo && setError(err.message))
    return () => { activo = false }
  }, [usuario?.id])

  const manejarLogout = async () => {
    await dispatch(logoutThunk())
    navigate(RUTAS.LOGIN, { replace: true })
  }

  if (!usuario) return null

  const perfil = { ...usuario, ...datosExtra }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Mi perfil</h1>
        {error && <div className="form-alert" role="alert">{error}</div>}
        <dl className="profile-list">
          <div><dt>Nombre</dt><dd>{[perfil.nombre, perfil.apellido].filter(Boolean).join(' ')}</dd></div>
          <div><dt>Nombre de usuario</dt><dd>{perfil.nombreUsuario || '—'}</dd></div>
          <div><dt>Email</dt><dd>{perfil.email}</dd></div>
          <div><dt>Rol</dt><dd>{ROLES[perfil.rol] || perfil.rol || '—'}</dd></div>
          <div><dt>Sexo</dt><dd>{SEXOS[perfil.sexo] || perfil.sexo || '—'}</dd></div>
          <div><dt>Fecha de nacimiento</dt><dd>{perfil.fechaNacimiento || '—'}</dd></div>
        </dl>
        <button type="button" className="btn" onClick={manejarLogout}>
          Cerrar sesión
        </button>
      </section>
    </main>
  )
}