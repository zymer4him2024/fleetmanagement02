import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/global.css';
import 'leaflet/dist/leaflet.css';
import { FleetThemeProvider } from './lib/ui';
import { AuthProvider } from './lib/auth/AuthProvider';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find root element');
}

createRoot(rootElement).render(
  <StrictMode>
    <FleetThemeProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </FleetThemeProvider>
  </StrictMode>
);
