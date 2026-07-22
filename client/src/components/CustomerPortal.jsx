import React, { useState } from 'react';
import { Image, MessageCircle, Search, Send } from 'lucide-react';
import { API_BASE } from '../config/api';

export function CustomerPortal() {
  const [phone, setPhone] = useState('');
  const [orderId, setOrderId] = useState('');
  const [name, setName] = useState('');
  const [portal, setPortal] = useState({ bookings: [], messages: [], replies: [] });
  const [activeMessageId, setActiveMessageId] = useState('');
  const [chatText, setChatText] = useState('');
  const [image, setImage] = useState('');
  const [status, setStatus] = useState('');

  const loadPortal = async (event) => {
    event?.preventDefault();
    if (!phone && !orderId) return;
    setStatus('Loading your booking and messages...');
    const params = new URLSearchParams();
    if (phone) params.set('phone', phone);
    if (orderId) params.set('orderId', orderId);
    const response = await fetch(`${API_BASE}/customer/portal?${params.toString()}`);
    if (!response.ok) {
      setStatus('Could not find details for that phone number or order ID yet.');
      return;
    }
    const data = await response.json();
    setPortal(data);
    setActiveMessageId(data.messages?.[0]?.id || '');
    setName(data.messages?.[0]?.name || data.bookings?.[0]?.name || '');
    setPhone((current) => current || data.bookings?.[0]?.phone || data.messages?.[0]?.phone || '');
    setOrderId((current) => current || data.bookings?.[0]?.order_id || '');
    setStatus(data.bookings.length || data.messages.length ? '' : 'No bookings or messages found yet. Send a message below to start a chat.');
  };

  const handleImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  const sendMessage = async () => {
    if ((!phone && !orderId) || !chatText) return;
    const response = await fetch(`${API_BASE}/customer/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messageId: activeMessageId,
        name: name || 'Customer',
        phone,
        orderId,
        service: 'Customer chat',
        message: chatText,
        image
      })
    });
    if (!response.ok) {
      setStatus('Could not send message. Please try again.');
      return;
    }
    setChatText('');
    setImage('');
    await loadPortal();
  };

  const activeMessage = portal.messages.find((message) => message.id === activeMessageId) || portal.messages[0];
  const threadReplies = activeMessage ? portal.replies.filter((reply) => reply.message_id === activeMessage.id) : [];

  return (
    <div className="customer-portal">
      <form className="portal-search" onSubmit={loadPortal}>
        <label>Order ID<input value={orderId} onChange={(event) => setOrderId(event.target.value)} placeholder="FIN-2026-ABC123" /></label>
        <label>Phone used for booking<input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="445-322-9830" /></label>
        <button className="primary-btn" type="submit"><Search size={18} /> Check status</button>
      </form>

      {status && <p className="form-status">{status}</p>}

      <div className="portal-grid">
        <section className="portal-card">
          <h3>Booking Updates</h3>
          {portal.bookings.length === 0 ? (
            <p>No booking updates loaded.</p>
          ) : portal.bookings.map((booking) => (
            <article className="portal-booking" key={booking.id}>
              <span>Order ID: {booking.order_id || booking.id}</span>
              <span>{booking.date} / {booking.time}</span>
              <strong>{booking.service}</strong>
              <p>{booking.vehicle}</p>
              <mark>{booking.status}</mark>
            </article>
          ))}
        </section>

        <section className="portal-card">
          <h3>Chat With Admin</h3>
          {portal.messages.length > 1 && (
            <select value={activeMessage?.id || ''} onChange={(event) => setActiveMessageId(event.target.value)}>
              {portal.messages.map((message) => <option value={message.id} key={message.id}>{message.service || message.message}</option>)}
            </select>
          )}
          <div className="portal-thread">
            {activeMessage && <article className="bubble customer">{activeMessage.message}</article>}
            {threadReplies.map((reply) => (
              <article className={reply.sender === 'admin' ? 'bubble admin' : 'bubble customer'} key={reply.id}>
                {reply.image && <img src={reply.image} alt="Chat attachment" />}
                <p>{reply.text}</p>
              </article>
            ))}
          </div>
          <div className="portal-composer">
            {!activeMessage && <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />}
            {image && <img src={image} alt="Upload preview" />}
            <textarea value={chatText} onChange={(event) => setChatText(event.target.value)} placeholder="Ask a question or send details..." />
            <label className="upload-btn"><Image size={18} /> Picture<input type="file" accept="image/*" onChange={handleImage} /></label>
            <button className="primary-btn" type="button" onClick={sendMessage}><Send size={18} /> Send</button>
          </div>
          <p className="portal-note"><MessageCircle size={16} /> Replies from admin appear here after they respond.</p>
        </section>
      </div>
    </div>
  );
}
