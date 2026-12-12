import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { AlimentosPage } from './pages/AlimentosPage';
import { Layout } from './components/Layout';
import type { ReactNode } from 'react';

function RutaPrivada({ children }: {children: ReactNode}) {
  const { isAuthenticated } = useAuth(); 
  return isAuthenticated ? <>{<Layout>{children}</Layout>}</> : <Navigate to="/login" replace />;
}

function DiarioTemporal() {
  const { logout } = useAuth(); 
  return (
    <div className='min-h-screen bg-slate-950 text-white'>
      <div className="max-w-3xl mx-auto flex items-center justify-between border-b border-slate-800 pb-4">
        <h1 className='text-xl font-bold text-emeral-450'>FitFree · Diario</h1>
        <button
          onClick={logout}
          className='px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm cursor-pointer'
        >
          Cerrar Sesión
        </button>
      </div>
      <p className='max-w-3xl mx-auto mt-6 text-slate-400'>
        Sesión Iniciada correctamente. Aquí montaremos tus comidas y macros.
      </p>
    </div>
  );
}

function PerfilTemporal() {
  return <p className='text-slate-400'>Aquí configuraremos tu perfil y objetivos</p>
}

function App() {
  return(
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route path="/diario" element={<RutaPrivada><DiarioTemporal /></RutaPrivada>} />
          <Route path='*' element={<Navigate to="/diario" replace />} />
          <Route path='/alimentos' element={<RutaPrivada><AlimentosPage /></RutaPrivada>} />
          <Route path='/perfil' element={<RutaPrivada><PerfilTemporal /></RutaPrivada>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;