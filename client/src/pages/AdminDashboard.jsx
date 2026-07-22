import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Car,
  ChartNoAxesCombined,
  Clock3,
  DollarSign,
  Edit3,
  Eye,
  EyeOff,
  Home,
  Image,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  Plus,
  Save,
  Search,
  Scissors,
  Send,
  Sparkles,
  Trash2,
  Upload,
  Video,
  Wallet
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { FRONTEND_CONTENT_KEY, logoutAdmin } from '../config/auth';
import { API_BASE } from '../config/api';

// `client/src/data` was removed after seeding the database. Use empty
// defaults here and rely on the `/api` endpoints at runtime to populate data.
const packageGroups = [];
const faqs = [];
const locations = [];
const merch = [];
const offers = [];
const posts = [];
const reviews = [];
const videos = [];

const initialFinance = [
  { id: 'fin_1', type: 'Income', label: 'Executive Full Detail', amount: 495, status: 'Paid', date: '2026-06-25' },
  { id: 'fin_2', type: 'Income', label: 'Ceramic Coating Deposit', amount: 350, status: 'Pending', date: '2026-06-26' },
  { id: 'fin_3', type: 'Expense', label: 'Coating supplies', amount: 128, status: 'Paid', date: '2026-06-26' }
];

const initialSections = [
  { id: 'hero', name: 'Hero', visible: true, items: [{ title: 'Detailing, correction, and protection', body: 'Premium auto detailing and booking storefront.', image: '/Logo.jpg' }] },
  { id: 'services', name: 'Services', visible: true, items: [{ title: 'Express Exterior', body: 'A focused exterior refresh.', image: '/Logo.jpg' }, { title: 'Ceramic Coating', body: 'Long-term paint protection.', image: '/Insta_QR.jpg' }] },
  { id: 'setup', name: 'Mobile Setup', visible: true, items: [{ title: 'Own Power Source', body: 'Prepared for driveway, office, or shop appointments.', image: '/Insta_QR.jpg' }] },
  { id: 'booking', name: 'Online Booking', visible: true, items: [{ title: 'Request booking', body: 'Customers can schedule packages.', image: '/Insta_QR.jpg' }] },
  { id: 'track', name: 'Track Booking & Chat', visible: true, items: [{ title: 'Customer portal', body: 'Customers can see schedule updates and chat with admin.' }] },
  { id: 'reviews', name: 'Reviews', visible: true, items: reviews.map((review) => ({ title: review.name, body: review.text })) },
  { id: 'locations', name: 'Locations', visible: true, items: locations.map((location) => ({ title: location.name, body: `${location.address} - ${location.hours}` })) },
  { id: 'difference', name: 'Why Choose Finesse', visible: true, items: [{ title: 'Finish-first standards', body: 'Clean inspection, careful prep, and polished handoff.' }] },
  { id: 'merch', name: 'Merch', visible: true, items: merch.map((product) => ({ title: product.item, body: product.price, image: '/Logo.jpg' })) },
  { id: 'gift-cards', name: 'Gift Cards', visible: true, items: [{ title: 'Give a spotless ride', body: 'Gift card requests and package gifting.' }] },
  { id: 'offers', name: 'Offers', visible: true, items: offers.map((offer) => ({ title: offer, body: 'Current special' })) },
  { id: 'videos', name: 'Videos', visible: true, items: videos.map((video) => ({ title: video, body: 'Video content slot', videoUrl: '' })) },
  { id: 'blog', name: 'Blog', visible: true, items: posts.map((post) => ({ title: post.title, body: post.tag, image: '/Insta_QR.jpg' })) },
  { id: 'faq', name: 'FAQ', visible: true, items: faqs.map(([question, answer]) => ({ title: question, body: answer })) },
  { id: 'contact', name: 'Contact', visible: true, items: [{ title: 'Phone', body: '445-322-9830' }, { title: 'Instagram', body: '@finesseautostudio' }] }
];

const panels = [
  ['overview', 'Overview', ChartNoAxesCombined],
  ['finance', 'Finance', DollarSign],
  ['messages', 'Messages', MessageCircle],
  ['schedule', 'Schedule', CalendarDays],
  ['frontend', 'Manage Website', Edit3],
  ['operations', 'Operations', Car]
];

const imageSectionIds = new Set(['hero', 'services', 'setup', 'booking', 'merch', 'gift-cards', 'blog']);
const videoSectionIds = new Set(['videos']);

const initialServices = packageGroups.flatMap((group, groupIndex) => group.packages.map((service, serviceIndex) => ({
  id: `local_${groupIndex}_${serviceIndex}`,
  group_label: group.label,
  name: service.name,
  detail: service.detail,
  price: service.price,
  amount: service.amount,
  features: service.features,
  image: service.image,
  badge: service.badge || '',
  visible: true,
  sort_order: groupIndex * 100 + serviceIndex + 1
})));

function normalizeContentItem(item, sectionId, index = 0) {
  return {
    id: item.id || `${sectionId}_${index + 1}`,
    section_id: item.section_id || sectionId,
    title: item.title || '',
    body: item.body || '',
    image: item.image || '',
    video_url: item.video_url || item.videoUrl || '',
    sort_order: item.sort_order || index + 1
  };
}

function normalizeSections(items) {
  return (items || []).map((section, sectionIndex) => ({
    id: section.id,
    name: section.name,
    visible: section.visible !== false,
    sort_order: section.sort_order || sectionIndex + 1,
    items: (section.items || []).map((item, itemIndex) => normalizeContentItem(item, section.id, itemIndex))
  }));
}

function toApiContentItem(item) {
  return {
    title: item.title || '',
    body: item.body || '',
    image: item.image || '',
    video_url: item.video_url || item.videoUrl || ''
  };
}

function normalizeService(service) {
  return {
    id: service.id,
    group_label: service.group_label || service.groupLabel || 'Services',
    name: service.name || '',
    detail: service.detail || '',
    price: service.price || '',
    amount: Number(service.amount || 0),
    features: Array.isArray(service.features)
      ? service.features
      : String(service.features || '').split('\n').map((feature) => feature.trim()).filter(Boolean),
    image: service.image || '',
    badge: service.badge || '',
    visible: service.visible !== false,
    sort_order: service.sort_order || 0
  };
}

function toApiService(service) {
  return {
    group_label: service.group_label || 'Services',
    name: service.name || '',
    detail: service.detail || '',
    price: service.price || '',
    amount: Number(service.amount || 0),
    features: Array.isArray(service.features)
      ? service.features
      : String(service.features || '').split('\n').map((feature) => feature.trim()).filter(Boolean),
    image: service.image || '',
    badge: service.badge || '',
    visible: service.visible !== false,
    sort_order: service.sort_order || 0
  };
}

export function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [activePanel, setActivePanel] = useState('overview');
  const [financeRows, setFinanceRows] = useState(initialFinance);
  const [newFinance, setNewFinance] = useState({ type: 'Income', label: '', amount: '', status: 'Pending', date: '' });
  const [messageReplies, setMessageReplies] = useState({});
  const [selectedMessageId, setSelectedMessageId] = useState(null);
  const [uploadPreview, setUploadPreview] = useState('');
  const [sections, setSections] = useState(() => {
    const saved = localStorage.getItem(FRONTEND_CONTENT_KEY);
    return saved ? normalizeSections(JSON.parse(saved)) : normalizeSections(initialSections);
  });
  const [services, setServices] = useState(initialServices);
  const [contentDrafts, setContentDrafts] = useState({});
  const [serviceDrafts, setServiceDrafts] = useState({});
  const [frontendStatus, setFrontendStatus] = useState('');
  const [overviewBookingFilters, setOverviewBookingFilters] = useState({ search: '', status: 'all', date: '' });
  const [scheduleBookingFilters, setScheduleBookingFilters] = useState({ search: '', status: 'all', date: '' });

  useEffect(() => {
    loadAdminOverview();
    loadFrontendSections();
  }, []);

  const loadAdminOverview = async () => {
    try {
      const response = await fetch(`${API_BASE}/admin/overview`);
      if (!response.ok) throw new Error('API unavailable');
      const payload = await response.json();
      setData(payload);
      setSelectedMessageId((current) => {
        const stillExists = payload.messages?.some((message) => message.id === current);
        return stillExists ? current : payload.messages?.[0]?.id || null;
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const loadFrontendSections = async () => {
    try {
      const response = await fetch(`${API_BASE}/frontend`);
      if (!response.ok) throw new Error('Website content API unavailable');
      const payload = await response.json();
      setSections(normalizeSections(payload.sections || initialSections));
      setServices((payload.services?.length ? payload.services : initialServices).map(normalizeService));
      setFrontendStatus('');
    } catch (err) {
      setFrontendStatus('Using local website content until the API is available.');
    }
  };

  useEffect(() => {
    if (!['overview', 'messages', 'schedule'].includes(activePanel)) return undefined;
    const interval = setInterval(loadAdminOverview, 4000);
    return () => clearInterval(interval);
  }, [activePanel]);

  useEffect(() => {
    localStorage.setItem(FRONTEND_CONTENT_KEY, JSON.stringify(sections));
  }, [sections]);

  const bookings = data?.bookings || [];
  const messages = data?.messages || [];
  const allReplies = data?.replies || [];
  const selectedMessage = messages.find((message) => message.id === selectedMessageId) || messages[0];

  const timeline = useMemo(() => {
    return [...bookings].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [bookings]);

  const filterBookings = (items, filters) => {
    const query = filters.search.trim().toLowerCase();
    return items.filter((booking) => {
      const searchable = [
        booking.name,
        booking.phone,
        booking.vehicle,
        booking.service,
        booking.order_id,
        booking.status
      ].join(' ').toLowerCase();
      const matchesSearch = !query || searchable.includes(query);
      const matchesStatus = filters.status === 'all' || booking.status === filters.status;
      const matchesDate = !filters.date || booking.date === filters.date;
      return matchesSearch && matchesStatus && matchesDate;
    });
  };

  const overviewTimeline = filterBookings(timeline, overviewBookingFilters).slice(0, 4);
  const scheduleTimeline = filterBookings(timeline, scheduleBookingFilters);

  const financeSummary = useMemo(() => {
    const income = financeRows.filter((row) => row.type === 'Income').reduce((sum, row) => sum + Number(row.amount || 0), 0);
    const expenses = financeRows.filter((row) => row.type === 'Expense').reduce((sum, row) => sum + Number(row.amount || 0), 0);
    return { income, expenses, net: income - expenses };
  }, [financeRows]);

  if (error) {
    return <main className="admin-shell"><p className="admin-error">Admin API error: {error}</p></main>;
  }

  if (!data) {
    return <main className="admin-shell"><p className="loading">Loading dashboard...</p></main>;
  }

  const stats = [
    ['Revenue', `$${financeSummary.net.toLocaleString()}`, DollarSign],
    ['Pending bookings', data.summary.pendingBookings, Clock3],
    ['Today schedule', data.summary.todayBookings, CalendarDays],
    ['New messages', data.summary.unreadMessages, Mail]
  ];

  const logout = () => {
    logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  const addFinanceRow = (event) => {
    event.preventDefault();
    if (!newFinance.label || !newFinance.amount) return;
    setFinanceRows((rows) => [{ id: `fin_${Date.now()}`, ...newFinance, amount: Number(newFinance.amount) }, ...rows]);
    setNewFinance({ type: 'Income', label: '', amount: '', status: 'Pending', date: '' });
  };

  const handleUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setUploadPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const sendReply = async () => {
    if (!selectedMessage) return;
    const text = messageReplies.draft || 'Thanks for reaching out. We will follow up shortly.';
    const response = await fetch(`${API_BASE}/admin/messages/${selectedMessage.id}/replies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, image: uploadPreview })
    });
    if (!response.ok) return;
    await loadAdminOverview();
    setMessageReplies((replies) => ({ ...replies, draft: '' }));
    setUploadPreview('');
  };

  const updateBookingStatus = async (bookingId, status) => {
    const response = await fetch(`${API_BASE}/admin/bookings/${bookingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (!response.ok) return;
    await loadAdminOverview();
  };

  const toggleSection = async (sectionId) => {
    const section = sections.find((item) => item.id === sectionId);
    if (!section) return;
    const nextVisible = !section.visible;
    setSections((items) => items.map((item) => item.id === sectionId ? { ...item, visible: nextVisible } : item));
    try {
      const response = await fetch(`${API_BASE}/admin/frontend/sections/${sectionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visible: nextVisible })
      });
      if (!response.ok) throw new Error('Visibility update failed');
      await loadFrontendSections();
    } catch (err) {
      setFrontendStatus(err.message);
    }
  };

  const moveSection = async (sectionId, direction) => {
    // direction: -1 = up, 1 = down
    const idx = sections.findIndex((s) => s.id === sectionId);
    if (idx === -1) return;
    const target = idx + direction;
    if (target < 0 || target >= sections.length) return;

    const newSections = sections.slice();
    const [moved] = newSections.splice(idx, 1);
    newSections.splice(target, 0, moved);
    // Update local state optimistically
    setSections(newSections);

    try {
      // Persist new ordering by updating sort_order for all sections
      await Promise.all(newSections.map((s, i) => fetch(`${API_BASE}/admin/frontend/sections/${s.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sort_order: i + 1 })
      })));
      await loadFrontendSections();
      setFrontendStatus('Section order updated.');
    } catch (err) {
      setFrontendStatus(err.message);
      // reload to previous state
      await loadFrontendSections();
    }
  };

  const deleteContentItem = async (sectionId, itemId) => {
    setSections((items) => items.map((section) => {
      if (section.id !== sectionId) return section;
      return { ...section, items: section.items.filter((item) => item.id !== itemId) };
    }));
    try {
      const response = await fetch(`${API_BASE}/admin/frontend/items/${itemId}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Delete failed');
      await loadFrontendSections();
    } catch (err) {
      setFrontendStatus(err.message);
    }
  };

  const saveContentItem = async (sectionId, itemId) => {
    const draft = contentDrafts[`${sectionId}_${itemId}`];
    if (!draft) return;
    setSections((items) => items.map((section) => {
      if (section.id !== sectionId) return section;
      return {
        ...section,
        items: section.items.map((item) => item.id === itemId ? normalizeContentItem(draft, sectionId) : item)
      };
    }));
    try {
      const response = await fetch(`${API_BASE}/admin/frontend/items/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toApiContentItem(draft))
      });
      if (!response.ok) throw new Error('Save failed');
      await loadFrontendSections();
      setFrontendStatus('Saved.');
    } catch (err) {
      setFrontendStatus(err.message);
    }
  };

  const createContentItem = async (sectionId) => {
    const draft = contentDrafts[`${sectionId}_new`];
    if (!draft?.title) return;
    try {
      const response = await fetch(`${API_BASE}/admin/frontend/sections/${sectionId}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toApiContentItem(draft))
      });
      if (!response.ok) throw new Error('Create failed');
      await loadFrontendSections();
      setContentDrafts((drafts) => ({ ...drafts, [`${sectionId}_new`]: { title: '', body: '', image: '', video_url: '' } }));
      setFrontendStatus('Created.');
    } catch (err) {
      setFrontendStatus(err.message);
    }
  };

  const saveServicePackage = async (serviceId) => {
    const draft = serviceDrafts[serviceId];
    if (!draft) return;
    setServices((items) => items.map((item) => item.id === serviceId ? normalizeService(draft) : item));
    try {
      const response = await fetch(`${API_BASE}/admin/services/${serviceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toApiService(draft))
      });
      if (!response.ok) throw new Error('Service save failed');
      await loadFrontendSections();
      setFrontendStatus('Service saved.');
    } catch (err) {
      setFrontendStatus(err.message);
    }
  };

  const createServicePackage = async () => {
    const draft = serviceDrafts.new || { group_label: 'Services', name: '', detail: '', price: '', amount: 0, features: [], image: '', badge: '', visible: true };
    if (!draft.name || !draft.group_label) return;
    try {
      const response = await fetch(`${API_BASE}/admin/services`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toApiService(draft))
      });
      if (!response.ok) throw new Error('Service create failed');
      await loadFrontendSections();
      setServiceDrafts((drafts) => ({ ...drafts, new: { group_label: '', name: '', detail: '', price: '', amount: '', features: [], image: '', badge: '', visible: true } }));
      setFrontendStatus('Service created.');
    } catch (err) {
      setFrontendStatus(err.message);
    }
  };

  const deleteServicePackage = async (serviceId) => {
    setServices((items) => items.filter((item) => item.id !== serviceId));
    try {
      const response = await fetch(`${API_BASE}/admin/services/${serviceId}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Service delete failed');
      await loadFrontendSections();
      setFrontendStatus('Service deleted.');
    } catch (err) {
      setFrontendStatus(err.message);
    }
  };

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <button className="admin-logo" onClick={() => navigate('/')}>
          <img src="/Logo.jpg" alt="Finesse Auto Studio" />
        </button>
        <nav>
          {panels.map(([key, label, Icon]) => (
            <button className={activePanel === key ? 'active' : ''} key={key} onClick={() => setActivePanel(key)}>
              <Icon size={18} /> {label}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-actions">
          <button onClick={() => navigate('/')}><Home size={18} /> Website</button>
          <button onClick={logout}><LogOut size={18} /> Logout</button>
        </div>
      </aside>

      <section className="admin-content">
        <section className="admin-hero">
          <div>
            <p className="eyebrow">Admin Panel</p>
            <h1>{panels.find(([key]) => key === activePanel)?.[1] || 'Dashboard'}</h1>
            <p>Control finances, messages, schedules, and frontend content from one private workspace.</p>
          </div>
        </section>

        {activePanel === 'overview' && (
          <>
            <section className="stat-grid">
              {stats.map(([label, value, Icon]) => (
                <article className="stat" key={label}>
                  <Icon size={22} />
                  <span>{label}</span>
                  <strong>{value}</strong>
                </article>
              ))}
            </section>
            <section className="dashboard-grid">
              <DashboardPanel title="Recent Schedule" icon={CalendarDays}>
                <BookingFilters filters={overviewBookingFilters} setFilters={setOverviewBookingFilters} compact />
                <ScheduleList timeline={overviewTimeline} onStatusChange={updateBookingStatus} />
              </DashboardPanel>
              <DashboardPanel title="Latest Messages" icon={Mail}>
                <MessageSummary messages={messages} />
              </DashboardPanel>
            </section>
          </>
        )}

        {activePanel === 'finance' && (
          <FinancePanel
            financeRows={financeRows}
            newFinance={newFinance}
            setNewFinance={setNewFinance}
            addFinanceRow={addFinanceRow}
            financeSummary={financeSummary}
          />
        )}

        {activePanel === 'messages' && (
          <MessengerPanel
            messages={messages}
            selectedMessage={selectedMessage}
            setSelectedMessageId={setSelectedMessageId}
            replies={messageReplies}
            savedReplies={allReplies}
            setReplies={setMessageReplies}
            uploadPreview={uploadPreview}
            handleUpload={handleUpload}
            sendReply={sendReply}
          />
        )}

        {activePanel === 'schedule' && (
          <DashboardPanel title="Booking Schedules" icon={CalendarDays}>
            <BookingFilters filters={scheduleBookingFilters} setFilters={setScheduleBookingFilters} />
            <ScheduleList timeline={scheduleTimeline} onStatusChange={updateBookingStatus} />
          </DashboardPanel>
        )}

        {activePanel === 'frontend' && (
          <FrontendManager
            sections={sections}
            toggleSection={toggleSection}
            deleteContentItem={deleteContentItem}
            saveContentItem={saveContentItem}
            createContentItem={createContentItem}
            contentDrafts={contentDrafts}
            setContentDrafts={setContentDrafts}
            frontendStatus={frontendStatus}
            services={services}
            serviceDrafts={serviceDrafts}
            setServiceDrafts={setServiceDrafts}
            saveServicePackage={saveServicePackage}
            createServicePackage={createServicePackage}
            deleteServicePackage={deleteServicePackage}
          />
        )}

        {activePanel === 'operations' && (
          <DashboardPanel title="Operations" icon={Car}>
            <div className="ops-list">
              <p><Scissors size={18} /> 3 vehicles in active workflow</p>
              <p><Package size={18} /> 2 merch orders ready for pickup</p>
              <p><Sparkles size={18} /> 6 coating follow-ups this week</p>
            </div>
          </DashboardPanel>
        )}
      </section>
    </main>
  );
}

function FinancePanel({ financeRows, newFinance, setNewFinance, addFinanceRow, financeSummary }) {
  return (
    <section className="admin-stack">
      <div className="finance-summary-grid">
        <article><Wallet size={22} /><span>Income</span><strong>${financeSummary.income.toLocaleString()}</strong></article>
        <article><DollarSign size={22} /><span>Expenses</span><strong>${financeSummary.expenses.toLocaleString()}</strong></article>
        <article><ChartNoAxesCombined size={22} /><span>Net</span><strong>${financeSummary.net.toLocaleString()}</strong></article>
      </div>
      <form className="admin-inline-form" onSubmit={addFinanceRow}>
        <select value={newFinance.type} onChange={(event) => setNewFinance({ ...newFinance, type: event.target.value })}>
          <option>Income</option>
          <option>Expense</option>
        </select>
        <input placeholder="Label" value={newFinance.label} onChange={(event) => setNewFinance({ ...newFinance, label: event.target.value })} />
        <input placeholder="Amount" type="number" value={newFinance.amount} onChange={(event) => setNewFinance({ ...newFinance, amount: event.target.value })} />
        <input type="date" value={newFinance.date} onChange={(event) => setNewFinance({ ...newFinance, date: event.target.value })} />
        <button className="primary-btn" type="submit"><Plus size={18} /> Add</button>
      </form>
      <div className="admin-table">
        {financeRows.map((row) => (
          <article key={row.id}>
            <span>{row.date || 'No date'}</span>
            <strong>{row.label}</strong>
            <span>{row.type}</span>
            <span>{row.status}</span>
            <strong>${Number(row.amount).toLocaleString()}</strong>
          </article>
        ))}
      </div>
    </section>
  );
}

function MessengerPanel({ messages, selectedMessage, setSelectedMessageId, replies, savedReplies, setReplies, uploadPreview, handleUpload, sendReply }) {
  return (
    <section className="messenger-panel">
      <div className="conversation-list">
        {messages.map((message) => (
          <button className={selectedMessage?.id === message.id ? 'active' : ''} key={message.id} onClick={() => setSelectedMessageId(message.id)}>
            <strong>{message.name}</strong>
            <span>{message.service || 'General message'}</span>
          </button>
        ))}
      </div>
      <div className="chat-window">
        {selectedMessage ? (
          <>
            <header>
              <div>
                <h2>{selectedMessage.name}</h2>
                <p>{selectedMessage.phone} / {selectedMessage.email || 'No email'}</p>
              </div>
            </header>
            <div className="chat-thread">
              <article className="bubble customer">{selectedMessage.message}</article>
              {savedReplies.filter((reply) => reply.message_id === selectedMessage.id).map((reply) => (
                <article className={reply.sender === 'admin' ? 'bubble admin' : 'bubble customer'} key={reply.id}>
                  {reply.image && <img src={reply.image} alt="Uploaded response attachment" />}
                  <p>{reply.text}</p>
                </article>
              ))}
            </div>
            <div className="chat-composer">
              {uploadPreview && <img src={uploadPreview} alt="Upload preview" />}
              <textarea
                placeholder="Send a response..."
                value={replies.draft || ''}
                onChange={(event) => setReplies({ ...replies, draft: event.target.value })}
              />
              <label className="upload-btn"><Upload size={18} /> Picture<input type="file" accept="image/*" onChange={handleUpload} /></label>
              <button className="primary-btn" onClick={sendReply}><Send size={18} /> Send</button>
            </div>
          </>
        ) : <p className="empty-state">No messages yet.</p>}
      </div>
    </section>
  );
}

function ScheduleList({ timeline, onStatusChange }) {
  return (
    <div className="timeline schedule-admin-list">
      {timeline.length === 0 ? (
        <p className="empty-state">No bookings match the current filters.</p>
      ) : timeline.map((booking) => (
        <article key={booking.id}>
          <time>{booking.date} / {booking.time}</time>
          <div>
            <h3>{booking.name}</h3>
            <p>Order ID: {booking.order_id || booking.id}</p>
            <p>{booking.vehicle} - {booking.service}</p>
          </div>
          <select value={booking.status} onChange={(event) => onStatusChange(booking.id, event.target.value)}>
            <option>pending</option>
            <option>confirmed</option>
            <option>completed</option>
            <option>cancelled</option>
          </select>
        </article>
      ))}
    </div>
  );
}

function BookingFilters({ filters, setFilters, compact = false }) {
  const update = (field, value) => setFilters({ ...filters, [field]: value });
  const clear = () => setFilters({ search: '', status: 'all', date: '' });

  return (
    <div className={compact ? 'booking-filters compact' : 'booking-filters'}>
      <label className="search-field">
        <Search size={18} />
        <input
          value={filters.search}
          onChange={(event) => update('search', event.target.value)}
          placeholder="Search name, order ID, phone, vehicle, service..."
        />
      </label>
      <select value={filters.status} onChange={(event) => update('status', event.target.value)}>
        <option value="all">All statuses</option>
        <option value="pending">Pending</option>
        <option value="confirmed">Confirmed</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <input type="date" value={filters.date} onChange={(event) => update('date', event.target.value)} />
      <button type="button" onClick={clear}>Clear</button>
    </div>
  );
}

function FrontendManager({
  sections,
  toggleSection,
  deleteContentItem,
  saveContentItem,
  createContentItem,
  contentDrafts,
  setContentDrafts,
  frontendStatus,
  services,
  serviceDrafts,
  setServiceDrafts,
  saveServicePackage,
  createServicePackage,
  deleteServicePackage
}) {
  const mediaTypeFor = (sectionId) => {
    if (videoSectionIds.has(sectionId)) return 'video';
    if (imageSectionIds.has(sectionId)) return 'image';
    return 'none';
  };

  const setDraftValue = (key, draft, field, value) => {
    setContentDrafts({ ...contentDrafts, [key]: { ...draft, [field]: value } });
  };

  return (
    <section className="frontend-manager">
      {frontendStatus && <p className="admin-status">{frontendStatus}</p>}
      {sections.map((section) => (
        <article className="frontend-section-card" key={section.id}>
          <header>
            <div>
              <h2>{section.name}</h2>
              <p>{section.items.length} content item(s)</p>
            </div>
            <div className="section-controls">
              <button className="move" title="Move up" onClick={() => moveSection(section.id, -1)}>↑</button>
              <button className="move" title="Move down" onClick={() => moveSection(section.id, 1)}>↓</button>
              <button className={section.visible ? 'visibility on' : 'visibility'} onClick={() => toggleSection(section.id)}>
                {section.visible ? <Eye size={18} /> : <EyeOff size={18} />}
                {section.visible ? 'Visible' : 'Hidden'}
              </button>
            </div>
          </header>

          {section.id === 'services' ? (
            <ServicePackageManager
              services={services}
              serviceDrafts={serviceDrafts}
              setServiceDrafts={setServiceDrafts}
              saveServicePackage={saveServicePackage}
              createServicePackage={createServicePackage}
              deleteServicePackage={deleteServicePackage}
            />
          ) : (
          <>

          <div className="content-editor-list">
            {section.items.map((item, index) => {
              const key = `${section.id}_${item.id}`;
              const draft = contentDrafts[key] || item;
              const mediaType = mediaTypeFor(section.id);
              return (
                <div className="content-editor-row" key={key}>
                  <input value={draft.title} onChange={(event) => setDraftValue(key, draft, 'title', event.target.value)} />
                  <textarea value={draft.body} onChange={(event) => setDraftValue(key, draft, 'body', event.target.value)} />
                  <MediaEditor
                    draft={draft}
                    draftKey={key}
                    mediaType={mediaType}
                    setContentDrafts={setContentDrafts}
                    contentDrafts={contentDrafts}
                  />
                  <button onClick={() => saveContentItem(section.id, item.id)}><Save size={17} /> Save</button>
                  <button onClick={() => deleteContentItem(section.id, item.id)}><Trash2 size={17} /> Delete</button>
                </div>
              );
            })}
          </div>

          <div className="content-create-row">
            {(() => {
              const newKey = `${section.id}_new`;
              const draft = contentDrafts[newKey] || { title: '', body: '', image: '', video_url: '' };
              const mediaType = mediaTypeFor(section.id);

              return (
                <>
            <input
              placeholder="New title"
              value={draft.title || ''}
              onChange={(event) => setContentDrafts({ ...contentDrafts, [newKey]: { ...draft, title: event.target.value } })}
            />
            <input
              placeholder="New body"
              value={draft.body || ''}
              onChange={(event) => setContentDrafts({ ...contentDrafts, [newKey]: { ...draft, body: event.target.value } })}
            />
            <MediaEditor
              draft={draft}
              draftKey={newKey}
              mediaType={mediaType}
              setContentDrafts={setContentDrafts}
              contentDrafts={contentDrafts}
            />
            <button className="primary-btn" onClick={() => createContentItem(section.id)}><Plus size={17} /> Create</button>
                </>
              );
            })()}
          </div>
          </>
          )}
        </article>
      ))}
    </section>
  );
}

function ServicePackageManager({ services, serviceDrafts, setServiceDrafts, saveServicePackage, createServicePackage, deleteServicePackage }) {
  const setDraft = (serviceId, service, field, value) => {
    setServiceDrafts({ ...serviceDrafts, [serviceId]: { ...service, [field]: value } });
  };

  const grouped = services.reduce((groups, service) => {
    const key = service.group_label || 'Services';
    groups[key] = groups[key] || [];
    groups[key].push(service);
    return groups;
  }, {});

  const newDraft = serviceDrafts.new || { group_label: '', name: '', detail: '', price: '', amount: '', features: [], image: '', badge: '', visible: true };

  return (
    <div className="service-manager">
      {Object.entries(grouped).map(([group, items]) => (
        <div className="service-editor-group" key={group}>
          <h3>{group}</h3>
          {items.map((service) => {
            const draft = serviceDrafts[service.id] || service;
            return (
              <ServiceEditorRow
                key={service.id}
                draft={draft}
                onChange={(field, value) => setDraft(service.id, draft, field, value)}
                onSave={() => saveServicePackage(service.id)}
                onDelete={() => deleteServicePackage(service.id)}
              />
            );
          })}
        </div>
      ))}

      <div className="service-editor-group">
        <h3>Create Service Package</h3>
        <ServiceEditorRow
          draft={newDraft}
          onChange={(field, value) => setServiceDrafts({ ...serviceDrafts, new: { ...newDraft, [field]: value } })}
          onSave={createServicePackage}
          saveLabel="Create"
        />
      </div>
    </div>
  );
}

function ServiceEditorRow({ draft, onChange, onSave, onDelete, saveLabel = 'Save' }) {
  const uploadImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange('image', reader.result);
    reader.readAsDataURL(file);
  };

  const featuresText = Array.isArray(draft.features) ? draft.features.join('\n') : draft.features || '';

  return (
    <div className="service-editor-row">
      <div className="service-editor-fields">
        <input placeholder="Group label" value={draft.group_label || ''} onChange={(event) => onChange('group_label', event.target.value)} />
        <input placeholder="Service name" value={draft.name || ''} onChange={(event) => onChange('name', event.target.value)} />
        <input placeholder="Price label, e.g. from $220" value={draft.price || ''} onChange={(event) => onChange('price', event.target.value)} />
        <input placeholder="Numeric amount" type="number" value={draft.amount || ''} onChange={(event) => onChange('amount', event.target.value)} />
        <input placeholder="Badge" value={draft.badge || ''} onChange={(event) => onChange('badge', event.target.value)} />
        <label className="visibility inline">
          <input type="checkbox" checked={draft.visible !== false} onChange={(event) => onChange('visible', event.target.checked)} />
          Visible
        </label>
      </div>
      <textarea placeholder="Service description" value={draft.detail || ''} onChange={(event) => onChange('detail', event.target.value)} />
      <textarea
        placeholder="Features, one per line"
        value={featuresText}
        onChange={(event) => onChange('features', event.target.value.split('\n').map((feature) => feature.trim()).filter(Boolean))}
      />
      <div className="media-editor">
        <label className="media-label"><Image size={16} /> Service image</label>
        <input placeholder="Image URL" value={draft.image || ''} onChange={(event) => onChange('image', event.target.value)} />
        <label className="upload-btn compact"><Upload size={16} /> Upload<input type="file" accept="image/*" onChange={uploadImage} /></label>
        {draft.image && <img className="media-preview" src={draft.image} alt="Service preview" />}
      </div>
      <div className="service-editor-actions">
        <button onClick={onSave}><Save size={17} /> {saveLabel}</button>
        {onDelete && <button onClick={onDelete}><Trash2 size={17} /> Delete</button>}
      </div>
    </div>
  );
}

function MediaEditor({ draft, draftKey, mediaType, setContentDrafts, contentDrafts }) {
  if (mediaType === 'none') return <div className="media-empty">No media</div>;

  const updateDraft = (field, value) => {
    setContentDrafts({ ...contentDrafts, [draftKey]: { ...draft, [field]: value } });
  };

  const uploadImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateDraft('image', reader.result);
    reader.readAsDataURL(file);
  };

  if (mediaType === 'video') {
    return (
      <div className="media-editor">
        <label className="media-label"><Video size={16} /> Video URL</label>
        <input
          placeholder="YouTube, Vimeo, or MP4 URL"
          value={draft.video_url || ''}
          onChange={(event) => updateDraft('video_url', event.target.value)}
        />
        {draft.video_url ? (
          <div className="media-preview video-preview">
            <Video size={20} />
            <span>{draft.video_url}</span>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="media-editor">
      <label className="media-label"><Image size={16} /> Image</label>
      <input
        placeholder="Image URL"
        value={draft.image || ''}
        onChange={(event) => updateDraft('image', event.target.value)}
      />
      <label className="upload-btn compact"><Upload size={16} /> Upload<input type="file" accept="image/*" onChange={uploadImage} /></label>
      {draft.image ? (
        <img className="media-preview" src={draft.image} alt="Managed content preview" />
      ) : null}
    </div>
  );
}

function MessageSummary({ messages }) {
  return (
    <div className="message-list">
      {messages.map((message) => (
        <article key={message.id}>
          <strong>{message.name}</strong>
          <span>{message.phone}</span>
          <p>{message.message}</p>
        </article>
      ))}
    </div>
  );
}

function DashboardPanel({ title, icon: Icon, children }) {
  return (
    <section className="dashboard-panel">
      <header>
        <Icon size={20} />
        <h2>{title}</h2>
      </header>
      {children}
    </section>
  );
}
