import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { CartProvider } from './cart.jsx';
import { CatalogProvider } from './catalog.jsx';
import './styles.css';

// The admin panel is a separate bundle, loaded only on /admin.
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));
const isAdmin = window.location.pathname.startsWith('/admin');

// Home page hero load sequence: hide the hero text, then let it rise once fonts are ready
// (so nothing reflows mid-move). Never waits more than 1.2s; skipped for reduced motion.
const root = document.documentElement;
if (window.location.pathname === '/' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  root.classList.add('intro');
  const go = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('intro-go')));
  Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1200))]).then(go);
  setTimeout(() => root.classList.remove('intro', 'intro-go'), 3200);
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isAdmin ? (
      <Suspense fallback={null}>
        <AdminApp />
      </Suspense>
    ) : (
      <CatalogProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </CatalogProvider>
    )}
  </React.StrictMode>
);
