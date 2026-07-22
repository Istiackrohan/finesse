import React, { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { API_BASE } from '../config/api';

// Services list previously hardcoded in `client/src/data/content.js`.
// Fetch updated services from the API at runtime.

export function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', service: 'Signature Detail', message: '' });
  const [status, setStatus] = useState('');
  const [servicesList, setServicesList] = useState([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/frontend`);
        if (!res.ok) return;
        const payload = await res.json();
        // prefer grouped packages if provided by API
        const groups = payload.serviceGroups || [];
        if (mounted) setServicesList(groups.flatMap((g) => g.packages || []));
      } catch (e) {
        // keep empty list
      }
    })();
    return () => { mounted = false; };
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setStatus('Sending message...');
    const response = await fetch(`${API_BASE}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    setStatus(response.ok ? 'Message received. Finesse will follow up shortly.' : 'Could not send message. Please call or text.');
    if (response.ok) setForm({ name: '', email: '', phone: '', service: 'Signature Detail', message: '' });
  };

  return (
    <form className="form-panel" onSubmit={submit}>
      <label>Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
      <label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
      <label>Phone<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required /></label>
      <label>Interested in<select value={form.service} onChange={(event) => setForm({ ...form, service: event.target.value })}>{servicesList.map((service) => <option key={service.name}>{service.name}</option>)}</select></label>
      <label>Message<textarea value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} required /></label>
      <button className="primary-btn" type="submit"><MessageSquare size={18} /> Send message</button>
      {status && <p className="form-status">{status}</p>}
    </form>
  );
}
