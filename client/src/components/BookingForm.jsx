import React, { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Send, X } from 'lucide-react';
import { API_BASE } from '../config/api';

export function BookingForm({ selectedPackages }) {
  const [form, setForm] = useState({ name: '', phone: '', vehicle: '', service: 'Signature Detail', date: '', time: '' });
  const [status, setStatus] = useState('');
  const [orderId, setOrderId] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (selectedPackages.length > 0) {
      setForm((current) => ({ ...current, service: selectedPackages.join(', ') }));
    }
  }, [selectedPackages]);

  const submit = async (event) => {
    event.preventDefault();
    setStatus('Sending request...');
    const response = await fetch(`${API_BASE}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (response.ok) {
      const booking = await response.json();
      setOrderId(booking.order_id || booking.id);
      setCopied(false);
      setStatus('');
      setForm({ name: '', phone: '', vehicle: '', service: 'Signature Detail', date: '', time: '' });
    } else {
      setStatus('Could not send booking. Please call the studio.');
    }
  };

  const copyOrderId = async () => {
    if (!orderId) return;
    await navigator.clipboard.writeText(orderId);
    setCopied(true);
  };

  return (
    <>
      <form className="form-panel" onSubmit={submit}>
        <label>Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
        <label>Phone<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required /></label>
        <label>Vehicle<input value={form.vehicle} onChange={(event) => setForm({ ...form, vehicle: event.target.value })} required /></label>
        <label>Selected packages<textarea value={form.service} onChange={(event) => setForm({ ...form, service: event.target.value })} required /></label>
        <div className="form-row">
          <label>Date<input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required /></label>
          <label>Time<input type="time" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })} required /></label>
        </div>
        <button className="primary-btn" type="submit"><Send size={18} /> Request booking</button>
        {status && <p className="form-status">{status}</p>}
      </form>

      {orderId && (
        <div className="booking-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="booking-success-title">
          <section className="booking-modal">
            <button className="booking-modal-close" onClick={() => setOrderId('')} aria-label="Close booking confirmation"><X size={20} /></button>
            <CheckCircle2 size={42} />
            <p className="eyebrow">Booking Request Sent</p>
            <h2 id="booking-success-title">Save your Order ID</h2>
            <p>This ID is very important. You will need it to check schedule updates and chat with the admin about this booking.</p>
            <div className="order-id-box">
              <strong>{orderId}</strong>
              <button onClick={copyOrderId}><Copy size={18} /> {copied ? 'Copied' : 'Copy'}</button>
            </div>
            <a className="primary-btn" href="#track" onClick={() => setOrderId('')}>Track booking now</a>
          </section>
        </div>
      )}
    </>
  );
}
