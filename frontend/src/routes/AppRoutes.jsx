import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout    from '../components/layout/MainLayout';
import Dashboard     from '../pages/Dashboard';
import Unidades      from '../pages/Unidades';
import Departamentos from '../pages/Departamentos';
import Cursos        from '../pages/Cursos';
import Professores   from '../pages/Professores';
import Alunos        from '../pages/Alunos';
import TCCs          from '../pages/TCCs';
import TCCDetail     from '../pages/TCCs/TCCDetail';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard"     element={<Dashboard />} />
        <Route path="/unidades"      element={<Unidades />} />
        <Route path="/departamentos" element={<Departamentos />} />
        <Route path="/cursos"        element={<Cursos />} />
        <Route path="/professores"   element={<Professores />} />
        <Route path="/alunos"        element={<Alunos />} />
        <Route path="/tccs"          element={<TCCs />} />
        <Route path="/tccs/:id"      element={<TCCDetail />} />
        {/* Rota fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
