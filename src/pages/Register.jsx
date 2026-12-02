import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import FormField from '../components/FormField'
import { limpiarErrorAuth, limpiarRegistroExitoso, registerThunk } from '../store/slices/authSlice'
import { validarRegistro } from '../utils/validaciones'
import { RUTAS } from '../routes/rutas'

const INICIAL = {
  nombre: '', apellido: '', nombreUsuario: '', email: '',
  password: '', confirmarPassword: '', sexo: 'M', fechaNacimiento: '',
}

export default function Register() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { cargando, error, registroExitoso } = useSelector((state) => state.auth)
  const [form, setForm] = useState(INICIAL)
  const [errores, setErrores] = useState({})

  useEffect(() => {
    dispatch(limpiarErrorAuth())
    dispatch(limpiarRegistroExitoso())
  }, [dispatch])

  useEffect(() => {
    if (registroExitoso) {
      dispatch(limpiarRegistroExitoso())
      navigate(RUTAS.LOGIN, { replace: true })
    }
  }, [registroExitoso, dispatch, navigate])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = (e) => {
    e.preventDefault()
    const erroresForm = validarRegistro(form)
    setErrores(erroresForm)
    if (Object.keys(erroresForm).length > 0) return

    // confirmarPassword es solo del front: no forma parte de RegistroUsuarioRequest
    // eslint-disable-next-line no-unused-vars
    const { confirmarPassword, ...datos } = form
    dispatch(registerThunk(datos))
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <h1>Crear cuenta</h1>
        {error && <div className="form-alert" role="alert">{error}</div>}

        <div className="form-row">
          <FormField label={<>Nombre <span className="obligatorio">*</span></>} name="nombre" value={form.nombre} onChange={handleChange} error={errores.nombre} />
          <FormField label={<>Apellido <span className="obligatorio">*</span></>} name="apellido" value={form.apellido} onChange={handleChange} error={errores.apellido} />
        </div>
        <FormField label={<>Nombre de usuario <span className="obligatorio">*</span></>} name="nombreUsuario" value={form.nombreUsuario}
          onChange={handleChange} error={errores.nombreUsuario} />
        <FormField label={<>Email <span className="obligatorio">*</span></>} name="email" type="email" autoComplete="email"
          value={form.email} onChange={handleChange} error={errores.email} />
        <div className="form-row">
          <FormField label={<>Contraseña <span className="obligatorio">*</span></>} name="password" type="password" autoComplete="new-password"
            value={form.password} onChange={handleChange} error={errores.password} />
          <FormField label={<>Repetir contraseña <span className="obligatorio">*</span></>} name="confirmarPassword" type="password" autoComplete="new-password"
            value={form.confirmarPassword} onChange={handleChange} error={errores.confirmarPassword} />
        </div>
        <div className="form-row">
          <FormField label={<>Sexo <span className="obligatorio">*</span></>} name="sexo">
            <select id="sexo" name="sexo" value={form.sexo} onChange={handleChange}>
              <option value="M">Masculino</option>
              <option value="F">Femenino</option>
              <option value="Otro">Otro</option>
            </select>
          </FormField>
          <FormField label={<>Fecha de nacimiento <span className="obligatorio">*</span></>} name="fechaNacimiento" type="date"
            value={form.fechaNacimiento} onChange={handleChange} error={errores.fechaNacimiento} />
        </div>

        <button type="submit" className="btn btn-primary" disabled={cargando}>
          {cargando ? 'Creando cuenta…' : 'Registrarme'}
        </button>
        <Link to={RUTAS.LOGIN}>Iniciá sesión</Link>
      </form>
    </main>
  )
}