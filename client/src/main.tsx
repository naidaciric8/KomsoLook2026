import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { SettingsProvider } from './i18n/SettingsContext';
import { router } from './router';
import 'leaflet/dist/leaflet.css'; // styles for the maps (react-leaflet)
import './styles/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* language + theme are available to every page */}
    <SettingsProvider>
      <RouterProvider router={router} />
    </SettingsProvider>
  </StrictMode>,
);
