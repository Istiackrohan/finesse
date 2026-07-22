import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer';
import { Header } from './components/Header';
import { PrivateRoute } from './components/PrivateRoute';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminLogin } from './pages/AdminLogin';
import { PublicSite } from './pages/PublicSite';
import './styles.css';

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

function AppRoutes() {
  const navigateRouter = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState([]);

  const navigate = (path) => {
    navigateRouter(path);
    setMenuOpen(false);
    setCartOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addPackage = (service) => {
    setCart((items) => {
      const exists = items.find((item) => item.name === service.name);
      if (exists) {
        return items.map((item) => item.name === service.name ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...items, { ...service, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const removePackage = (name) => {
    setCart((items) => items.filter((item) => item.name !== name));
  };

  const selectedPackages = cart.map((item) => item.quantity > 1 ? `${item.name} x${item.quantity}` : item.name);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdminRoute && (
        <Header
          route={location.pathname}
          navigate={navigate}
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
          cartCount={cartCount}
          openCart={() => setCartOpen(true)}
        />
      )}
      <Routes>
        <Route path="/" element={<PublicSite addPackage={addPackage} selectedPackages={selectedPackages} />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin"
          element={
            <PrivateRoute>
              <AdminDashboard />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<PublicSite addPackage={addPackage} selectedPackages={selectedPackages} />} />
      </Routes>
      {!isAdminRoute && (
        <CartDrawer
          cart={cart}
          open={cartOpen}
          close={() => setCartOpen(false)}
          removePackage={removePackage}
        />
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
