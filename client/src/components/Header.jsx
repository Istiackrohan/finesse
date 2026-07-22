import React from 'react';
import { CalendarDays, Menu, ShoppingCart, X } from 'lucide-react';

const links = [
  ['Services', '#services'],
  ['Track', '#track'],
  ['Reviews', '#reviews'],
  ['Locations', '#locations'],
  ['Merch', '#merch'],
  ['Offers', '#offers'],
  ['Videos', '#videos'],
  ['Blog', '#blog'],
  ['Contact', '#contact']
];

export function Header({ route, navigate, menuOpen, setMenuOpen, cartCount, openCart }) {
  const goSection = (hash) => {
    if (route.startsWith('/admin')) {
      navigate('/');
      setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 80);
    } else {
      document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      setMenuOpen(false);
    }
  };

  return (
    <header className="site-header">
      <button className="brand" onClick={() => navigate('/')} aria-label="Finesse home">
        <img src="/Logo.jpg" alt="Finesse Auto Studio" />
      </button>
      <nav className={menuOpen ? 'nav open' : 'nav'}>
        {links.map(([label, hash]) => (
          <button key={label} onClick={() => goSection(hash)}>{label}</button>
        ))}
        <button className="nav-cta" onClick={() => goSection('#booking')}>
          <CalendarDays size={16} /> Book Schedule
        </button>
        <button className="nav-cta cart-button" onClick={openCart}>
          <ShoppingCart size={16} /> View Cart <span>{cartCount}</span>
        </button>
      </nav>
      <button className="icon-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
    </header>
  );
}
