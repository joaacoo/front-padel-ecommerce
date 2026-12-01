import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { obtenerCarritoThunk } from '../../store/slices/carritoSlice'
import Footer from './Footer'
import Navbar from './Navbar'

export default function Layout() {
  const dispatch = useDispatch()

  const usuarioId = useSelector(
    (state) => state.auth.usuario?.id
  )

  const estaAutenticado = useSelector(
    (state) => state.auth.estaAutenticado
  )

  const sesionVerificada = useSelector(
    (state) => state.auth.sesionVerificada
  )

  useEffect(() => {
    if (sesionVerificada && estaAutenticado && usuarioId) {
      dispatch(obtenerCarritoThunk(usuarioId))
    }
  }, [dispatch, sesionVerificada, estaAutenticado, usuarioId])

  return (
    <>
      <Navbar />

      <main>
        <Outlet />
      </main>

      <Footer />
    </>
  )
}