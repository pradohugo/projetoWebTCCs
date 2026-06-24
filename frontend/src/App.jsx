import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from './contexts/ToastContext';
import { UIProvider }    from './contexts/UIContext';
import AppRoutes         from './routes/AppRoutes';

export default function App() {
  return (
    <BrowserRouter>
      <UIProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </UIProvider>
    </BrowserRouter>
  );
}
