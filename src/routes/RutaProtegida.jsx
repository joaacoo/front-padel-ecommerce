import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { PROTEGER_RUTAS, RUTAS } from './rutas'
import { Cargando } from '../components/ui/Estado'

export default function RutaProtegida() {
  const estaAutenticado = useSelector(
    (state) => state.auth.estaAutenticado
  )

  const sesionVerificada = useSelector(
    (state) => state.auth.sesionVerificada
  )

  if (PROTEGER_RUTAS && !sesionVerificada) {
    return <Cargando texto="Verificando sesión..." />
  }

  if (PROTEGER_RUTAS && !estaAutenticado) {
    return <Navigate to={RUTAS.LOGIN} replace />
  }

  return <Outlet />
}
