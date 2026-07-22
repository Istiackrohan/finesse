import React from 'react';

export function Section({ id, title, kicker, children }) {
  return (
    <section className="section" id={id}>
      <div className="section-heading">
        <p>{kicker}</p>
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}
