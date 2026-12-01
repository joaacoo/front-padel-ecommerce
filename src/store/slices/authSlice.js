import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { usuarioService } from '../../services/usuarioService'
import { limpiarEstadoCarrito } from './carritoSlice'

const initialState = {
  usuario: null,
  estaAutenticado: false,
  cargando: false,
  error: null,
  registroExitoso: false,
  sesionVerificada: false,
  sessionEpoch: 0,
}

export const loginThunk = createAsyncThunk(
  'auth/login',
  async (credenciales, { rejectWithValue }) => {
    try {
      const usuario = await usuarioService.login(credenciales)
      return usuario
    } catch (error) {
      if (error.estado === 401) return rejectWithValue('Email o contraseña incorrectos')
      return rejectWithValue(error.message || 'Error al iniciar sesión')
    }
  }
)

export const registerThunk = createAsyncThunk(
  'auth/register',
  async (datos, { rejectWithValue }) => {
    try {
      return await usuarioService.register(datos)
    } catch (error) {
      return rejectWithValue(error.message || 'Error al registrar usuario')
    }
  }
)

export const verificarSesionThunk = createAsyncThunk(
  'auth/verificarSesion',
  async (_, { rejectWithValue }) => {
    try {
      const usuario = await usuarioService.me()
      return usuario
    } catch (error) {
      return rejectWithValue(error.message || 'Sesión no válida')
    }
  },
  {
    condition: (_, { getState }) => {
      const { cargando, sesionVerificada } = getState().auth

      return !cargando && !sesionVerificada
    }
  }
)

export const logoutThunk = createAsyncThunk(
  'auth/logout',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await usuarioService.logout()
      dispatch(limpiarEstadoCarrito())
      return null
    } catch (error) {
      return rejectWithValue(error.message || 'Error al cerrar sesión')
    }
  }
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    limpiarErrorAuth: (state) => {
      state.error = null
    },
    limpiarRegistroExitoso: (state) => {
      state.registroExitoso = false
    },
    sesionExpirada: (state) => {
      state.usuario = null
      state.estaAutenticado = false
      state.sesionVerificada = true
      state.sessionEpoch += 1
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginThunk.pending, (state) => {
        state.cargando = true
        state.error = null
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.cargando = false
        state.usuario = action.payload
        state.estaAutenticado = true
        state.sesionVerificada = true
        state.sessionEpoch += 1
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.cargando = false
        state.error = action.payload
      })

      .addCase(registerThunk.pending, (state) => {
        state.cargando = true
        state.error = null
        state.registroExitoso = false
      })
      .addCase(registerThunk.fulfilled, (state) => {
        state.cargando = false
        state.registroExitoso = true
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.cargando = false
        state.error = action.payload
        state.registroExitoso = false
      })

      .addCase(verificarSesionThunk.pending, (state) => {
        state.cargando = true
        state.error = null
      })
      .addCase(verificarSesionThunk.fulfilled, (state, action) => {
        state.cargando = false
        state.usuario = action.payload
        state.estaAutenticado = true
        state.sesionVerificada = true
        state.sessionEpoch += 1
      })
      .addCase(verificarSesionThunk.rejected, (state) => {
        state.cargando = false
        state.usuario = null
        state.estaAutenticado = false
        state.sesionVerificada = true
      })

      .addCase(logoutThunk.pending, (state) => {
        state.cargando = true
        state.error = null
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.cargando = false
        state.usuario = null
        state.estaAutenticado = false
        state.sesionVerificada = true
        state.sessionEpoch += 1
      })
      .addCase(logoutThunk.rejected, (state, action) => {
        state.cargando = false
        state.error = action.payload
      })
  },
})

export const { limpiarErrorAuth, limpiarRegistroExitoso, sesionExpirada } = authSlice.actions
export default authSlice.reducer
