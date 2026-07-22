import React from 'react';
import { CalendarDays, ShoppingCart, Trash2, X } from 'lucide-react';

export function CartDrawer({ cart, open, close, removePackage }) {
  const total = cart.reduce((sum, item) => sum + item.amount * item.quantity, 0);

  const bookSelected = () => {
    close();
    document.querySelector('#booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <aside className={open ? 'cart-drawer open' : 'cart-drawer'} aria-hidden={!open}>
      <div className="cart-head">
        <div>
          <p className="eyebrow">Selected Packages</p>
          <h2>View cart</h2>
        </div>
        <button className="icon-btn visible" onClick={close} aria-label="Close cart"><X size={20} /></button>
      </div>
      {cart.length === 0 ? (
        <div className="empty-cart">
          <ShoppingCart size={30} />
          <p>No packages selected yet.</p>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {cart.map((item) => (
              <article key={item.name}>
                <img src={item.image} alt="" />
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.price} / quantity {item.quantity}</p>
                </div>
                <button onClick={() => removePackage(item.name)} aria-label={`Remove ${item.name}`}>
                  <Trash2 size={18} />
                </button>
              </article>
            ))}
          </div>
          <div className="cart-total">
            <span>Estimated total</span>
            <strong>${total.toLocaleString()}+</strong>
          </div>
          <button className="primary-btn cart-checkout" onClick={bookSelected}>
            <CalendarDays size={18} /> Book selected packages
          </button>
        </>
      )}
    </aside>
  );
}
