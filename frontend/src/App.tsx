import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { AlimentosPage } from './pages/AlimentosPage';
import { Layout } from './components/Layout';
import { DiarioPage } from './pages/DiarioPage';
import type { ReactNode } from 'react';

function RutaPrivada({ children }: {children: ReactNode}) {
  const { isAuthenticated } = useAuth(); 
  return isAuthenticated ? <>{<Layout>{children}</Layout>}</> : <Navigate to="/login" replace />;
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
          <Route path="/diario" element={<RutaPrivada><DiarioPage /></RutaPrivada>} />
          <Route path='*' element={<Navigate to="/diario" replace />} />
          <Route path='/alimentos' element={<RutaPrivada><AlimentosPage /></RutaPrivada>} />
          <Route path='/perfil' element={<RutaPrivada><PerfilTemporal /></RutaPrivada>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;