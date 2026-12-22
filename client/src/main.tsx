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

// offline support (public/sw.js), only in the built app, in dev it would cache old files
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => console.warn('Service worker not registered:', error));
  });
}
