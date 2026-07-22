import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import { nanoid } from 'nanoid';

const app = express();
const port = process.env.PORT || 5050;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/rest\/v1\/?$/, '');

const supabase =
  supabaseUrl && process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY)
    : null;

const initialFrontendSections = [
  { id: 'hero', name: 'Hero', visible: true, sort_order: 1, items: [{ title: 'Detailing, correction, and protection', body: 'Premium auto detailing and booking storefront.', image: '/Logo.jpg' }] },
  { id: 'services', name: 'Services', visible: true, sort_order: 2, items: [{ title: 'Express Exterior', body: 'A focused exterior refresh.', image: '/Logo.jpg' }, { title: 'Ceramic Coating', body: 'Long-term paint protection.', image: '/Insta_QR.jpg' }] },
  { id: 'setup', name: 'Mobile Setup', visible: true, sort_order: 3, items: [{ title: 'Own Power Source', body: 'Prepared for driveway, office, or shop appointments.', image: '/Insta_QR.jpg' }] },
  { id: 'booking', name: 'Online Booking', visible: true, sort_order: 4, items: [{ title: 'Request booking', body: 'Customers can schedule packages.', image: '/Insta_QR.jpg' }] },
  { id: 'track', name: 'Track Booking & Chat', visible: true, sort_order: 5, items: [{ title: 'Customer portal', body: 'Customers can see schedule updates and chat with admin.' }] },
  { id: 'reviews', name: 'Reviews', visible: true, sort_order: 6, items: [{ title: 'Marcus Lee', body: 'The gloss on my black Audi looked better than delivery day. Clean booking, clean shop, clean result.' }, { title: 'Nadia Cruz', body: 'They explained every option without pushing. The ceramic package was absolutely worth it.' }, { title: 'Trevor King', body: 'Fast replies, beautiful work, and the car was ready exactly when promised.' }] },
  { id: 'locations', name: 'Locations', visible: true, sort_order: 7, items: [{ title: 'Main Studio', body: 'Philadelphia, PA - Mon-Sat 9:00 AM - 7:00 PM' }, { title: 'Mobile Detail Team', body: 'Serving nearby suburbs - By appointment' }] },
  { id: 'difference', name: 'Why Choose Finesse', visible: true, sort_order: 8, items: [{ title: 'Finish-first standards', body: 'Clean inspection, careful prep, and polished handoff.' }] },
  { id: 'merch', name: 'Merch', visible: true, sort_order: 9, items: [{ title: 'Finesse Hoodie', body: '$68', image: '/Logo.jpg' }, { title: 'Premium Microfiber Set', body: '$26', image: '/Logo.jpg' }, { title: 'Maintenance Detail Kit', body: '$120', image: '/Logo.jpg' }] },
  { id: 'gift-cards', name: 'Gift Cards', visible: true, sort_order: 10, items: [{ title: 'Give a spotless ride', body: 'Gift card requests and package gifting.' }] },
  { id: 'offers', name: 'Offers', visible: true, sort_order: 11, items: [{ title: '15% off first ceramic coating consultation', body: 'Current special' }, { title: 'Free interior ozone treatment with full correction', body: 'Current special' }, { title: 'Monthly maintenance plans for daily drivers', body: 'Current special' }] },
  { id: 'videos', name: 'Videos', visible: true, sort_order: 12, items: [{ title: 'Black paint correction before/after', body: 'Video content slot', videoUrl: '' }, { title: 'Foam wash and decontamination process', body: 'Video content slot', videoUrl: '' }, { title: 'Ceramic coating water behavior test', body: 'Video content slot', videoUrl: '' }] },
  { id: 'blog', name: 'Blog', visible: true, sort_order: 13, items: [{ title: 'How often should you detail a daily driver?', body: 'Care Guide', image: '/Insta_QR.jpg' }, { title: 'Paint correction vs. polish: what is the difference?', body: 'Education', image: '/Insta_QR.jpg' }, { title: 'Why ceramic coating still needs maintenance', body: 'Protection', image: '/Insta_QR.jpg' }] },
  { id: 'faq', name: 'FAQ', visible: true, sort_order: 14, items: [{ title: 'How long does a full detail take?', body: 'Express packages usually take a few hours. Executive details, correction, and coating services take longer depending on vehicle size and condition.' }, { title: 'Can I choose multiple packages?', body: 'Yes. Add as many packages as you need to the cart, then book them together from the scheduling form.' }, { title: 'Do you offer mobile appointments?', body: 'Yes, mobile appointments are available by schedule. Some correction and coating work may be recommended for studio conditions.' }] },
  { id: 'contact', name: 'Contact', visible: true, sort_order: 15, items: [{ title: 'Phone', body: '445-322-9830' }, { title: 'Instagram', body: '@finesseautostudio' }] }
].map((section) => ({
  ...section,
  items: section.items.map((item, index) => ({
    id: `${section.id}_${index + 1}`,
    section_id: section.id,
    title: item.title,
    body: item.body || '',
    image: item.image || '',
    video_url: item.videoUrl || item.video_url || '',
    sort_order: index + 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }))
}));

const initialServicePackages = [
  {
    group_label: 'Express Levels',
    packages: [
      { name: 'Express Exterior', price: 'from $100', amount: 100, image: '/Logo.jpg', badge: '', detail: 'A focused exterior refresh for gloss, clean wheels, glass, and short-term protection.', features: ['Hand wash and dry', 'Wheels and tires cleaned', 'Exterior glass', 'Spray wax finish'] },
      { name: 'Express Interior', price: 'from $180', amount: 180, image: '/Insta_QR.jpg', badge: '', detail: 'A quick but careful interior reset for surfaces, carpets, mats, and glass.', features: ['Full vacuum', 'Interior wipe-down', 'Mats cleaned', 'Leather and trim conditioner'] },
      { name: 'Express Full Detail', price: 'from $240', amount: 240, image: '/Logo.jpg', badge: 'Most Popular', detail: 'Exterior shine and interior comfort in one appointment.', features: ['Express exterior', 'Express interior', 'Spray wax', 'Trim dressing'] }
    ]
  },
  {
    group_label: 'Executive Levels',
    packages: [
      { name: 'Executive Exterior', price: 'from $160', amount: 160, image: '/Insta_QR.jpg', badge: '', detail: 'A deeper exterior service with paint decontamination and stronger protection.', features: ['Everything in Express Exterior', 'Clay treatment', 'Paint decon', 'Ceramic sealant'] },
      { name: 'Executive Interior', price: 'from $390', amount: 390, image: '/Logo.jpg', badge: '', detail: 'A restorative interior service for stains, embedded dirt, and full cabin freshness.', features: ['Everything in Express Interior', 'Seat shampoo', 'Floor shampoo', 'Steam cleaning'] },
      { name: 'Executive Full Detail', price: 'from $495', amount: 495, image: '/Insta_QR.jpg', badge: 'Best Value', detail: 'The complete inside-and-out detail for vehicles that need a full reset.', features: ['Executive exterior', 'Executive interior', 'Ceramic sealant', 'Steam and shampoo'] }
    ]
  },
  {
    group_label: 'Premium Add-ons',
    packages: [
      { name: 'Paint Correction', price: 'from $795', amount: 795, image: '/Logo.jpg', badge: '', detail: 'Swirl removal and gloss recovery for paint that needs clarity and depth.', features: ['Single or two-stage polishing', 'Haze removal', 'Gloss restoration', 'Coating-ready finish'] },
      { name: 'Ceramic Coating', price: 'from $1,195', amount: 1195, image: '/Insta_QR.jpg', badge: 'Long-Term Protection', detail: 'Professional paint protection with a slick, hydrophobic finish.', features: ['Paint decontamination', 'Correction prep', 'Ceramic application', 'Multi-year protection'] }
    ]
  }
].flatMap((group, groupIndex) => group.packages.map((service, serviceIndex) => ({
  id: `svc_${groupIndex + 1}_${serviceIndex + 1}`,
  group_label: group.group_label,
  name: service.name,
  detail: service.detail,
  price: service.price,
  amount: service.amount,
  features: service.features,
  image: service.image,
  badge: service.badge,
  visible: true,
  sort_order: groupIndex * 100 + serviceIndex + 1,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
})));

const memory = {
  messages: [
    {
      id: 'msg_seed_1',
      name: 'Jordan Miles',
      email: 'jordan@example.com',
      phone: '445-322-9830',
      service: 'Ceramic coating',
      message: 'Looking for a two-stage correction and coating estimate.',
      status: 'new',
      created_at: new Date().toISOString()
    }
  ],
  bookings: [
    {
      id: 'book_seed_1',
      name: 'Ari Patel',
      phone: '445-322-9830',
      vehicle: '2023 BMW M4',
      service: 'Signature detail',
      date: '2026-06-25',
      time: '10:00',
      status: 'confirmed',
      total: 320,
      order_id: 'FIN-BOOK-SEED1'
    },
    {
      id: 'book_seed_2',
      name: 'Mina Carter',
      phone: '445-322-9830',
      vehicle: '2021 Mercedes C300',
      service: 'Paint correction',
      date: '2026-06-25',
      time: '14:30',
      status: 'pending',
      total: 540,
      order_id: 'FIN-BOOK-SEED2'
    }
  ],
  frontendSections: initialFrontendSections,
  servicePackages: initialServicePackages,
  orders: [
    { id: 'ord_1', item: 'Finesse hoodie', total: 68, status: 'paid' },
    { id: 'ord_2', item: 'Detail kit', total: 120, status: 'paid' }
  ],
  messageReplies: [
    {
      id: 'reply_seed_1',
      message_id: 'msg_seed_1',
      sender: 'admin',
      text: 'Thanks Jordan. We can inspect the paint and send a correction/coating quote.',
      image: '',
      created_at: new Date().toISOString()
    }
  ]
};

function normalizePhone(phone = '') {
  return String(phone).replace(/\D/g, '');
}

function createOrderId() {
  return `FIN-${new Date().getFullYear()}-${nanoid(6).toUpperCase()}`;
}

function rememberRow(table, row) {
  if (!memory[table]) return row;
  const index = memory[table].findIndex((item) => item.id === row.id);
  if (index >= 0) {
    memory[table][index] = { ...memory[table][index], ...row };
  } else {
    memory[table].unshift(row);
  }
  return row;
}

function mergeRows(remoteRows = [], localRows = []) {
  const rows = new Map();
  remoteRows.forEach((row) => rows.set(row.id, row));
  localRows.forEach((row) => rows.set(row.id, { ...(rows.get(row.id) || {}), ...row }));
  return [...rows.values()].sort((a, b) => {
    const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
    const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
    return bTime - aTime;
  });
}

async function insertOrStore(table, payload) {
  const row = { id: nanoid(), ...payload, created_at: new Date().toISOString() };

  if (supabase) {
    const { data, error } = await supabase.from(table).insert(row).select().single();
    if (error) {
      console.warn(`Supabase insert failed for ${table}; using local memory fallback: ${error.message}`);
      return rememberRow(table, row);
    }
    return rememberRow(table, data);
  }

  return rememberRow(table, row);
}

async function listRows(table) {
  if (supabase) {
    const { data, error } = await supabase.from(table).select('*').order('created_at', { ascending: false });
    if (error) {
      console.warn(`Supabase read failed for ${table}; using local memory fallback: ${error.message}`);
      return memory[table];
    }
    return mergeRows(data, memory[table]);
  }

  return memory[table];
}

async function updateBookingStatus(bookingId, status) {
  if (supabase) {
    const { data, error } = await supabase.from('bookings').update({ status }).eq('id', bookingId).select().single();
    if (!error) return rememberRow('bookings', data);
    console.warn(`Supabase booking update failed; using local memory fallback: ${error.message}`);
  }

  const booking = memory.bookings.find((item) => item.id === bookingId);
  if (!booking) return null;
  booking.status = status;
  return booking;
}

async function addMessageReply(messageId, sender, text, image = '') {
  const reply = {
    id: nanoid(),
    message_id: messageId,
    sender,
    text,
    image,
    created_at: new Date().toISOString()
  };

  memory.messageReplies.push(reply);
  return reply;
}

function repliesForMessages(messages) {
  const ids = new Set(messages.map((message) => message.id));
  return memory.messageReplies.filter((reply) => ids.has(reply.message_id));
}

function normalizeFrontendSection(section) {
  return {
    id: section.id,
    name: section.name,
    visible: section.visible,
    sort_order: section.sort_order || 0,
    items: (section.items || [])
      .map((item) => ({
        id: item.id,
        section_id: item.section_id || section.id,
        title: item.title || '',
        body: item.body || '',
        image: item.image || '',
        video_url: item.video_url || item.videoUrl || '',
        sort_order: item.sort_order || 0,
        created_at: item.created_at,
        updated_at: item.updated_at
      }))
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
  };
}

function normalizeServicePackage(service) {
  const features = Array.isArray(service.features)
    ? service.features
    : String(service.features || '').split('\n').map((feature) => feature.trim()).filter(Boolean);
  return {
    id: service.id,
    group_label: service.group_label || 'Services',
    name: service.name || '',
    detail: service.detail || '',
    price: service.price || '',
    amount: Number(service.amount || 0),
    features,
    image: service.image || '',
    badge: service.badge || '',
    visible: service.visible !== false,
    sort_order: service.sort_order || 0,
    created_at: service.created_at,
    updated_at: service.updated_at
  };
}

function groupServicePackages(items = []) {
  const groups = new Map();
  items
    .map(normalizeServicePackage)
    .filter((service) => service.visible !== false)
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
    .forEach((service) => {
      if (!groups.has(service.group_label)) groups.set(service.group_label, []);
      groups.get(service.group_label).push({
        id: service.id,
        name: service.name,
        price: service.price,
        amount: service.amount,
        image: service.image,
        badge: service.badge,
        detail: service.detail,
        features: service.features
      });
    });

  return [...groups.entries()].map(([label, packages]) => ({ label, packages }));
}

async function getFrontendSections() {
  if (supabase) {
    const [{ data: sections, error: sectionError }, { data: contentItems, error: itemError }] = await Promise.all([
      supabase.from('frontend_sections').select('*').order('sort_order', { ascending: true }),
      supabase.from('frontend_content_items').select('*').order('sort_order', { ascending: true })
    ]);

    let items = contentItems || [];
    if (!sectionError && !itemError && sections?.length && items.length === 0) {
      const seedItems = initialFrontendSections.flatMap((section) => section.items);
      const { data: seededItems, error: seedError } = await supabase
        .from('frontend_content_items')
        .upsert(seedItems, { onConflict: 'id' })
        .select();
      if (!seedError) items = seededItems || [];
      if (seedError) console.warn(`Supabase frontend content seed failed; using local memory fallback: ${seedError.message}`);
    }

    if (!sectionError && !itemError && sections?.length) {
      const grouped = sections.map((section) => normalizeFrontendSection({
        ...section,
        items: (items || []).filter((item) => item.section_id === section.id)
      }));
      memory.frontendSections = grouped;
      return grouped;
    }

    if (sectionError || itemError) {
      console.warn(`Supabase frontend content read failed; using local memory fallback: ${sectionError?.message || itemError?.message}`);
    }
  }

  return memory.frontendSections.map(normalizeFrontendSection);
}

async function getServicePackages() {
  if (supabase) {
    const { data, error } = await supabase.from('service_packages').select('*').order('sort_order', { ascending: true });
    if (!error && data?.length) {
      memory.servicePackages = data.map(normalizeServicePackage);
      return memory.servicePackages;
    }

    if (!error && data?.length === 0) {
      const { data: seeded, error: seedError } = await supabase
        .from('service_packages')
        .upsert(initialServicePackages, { onConflict: 'id' })
        .select();
      if (!seedError) {
        memory.servicePackages = (seeded || []).map(normalizeServicePackage);
        return memory.servicePackages;
      }
      console.warn(`Supabase service package seed failed; using local memory fallback: ${seedError.message}`);
    }

    if (error) console.warn(`Supabase service package read failed; using local memory fallback: ${error.message}`);
  }

  return memory.servicePackages.map(normalizeServicePackage);
}

async function createServicePackage(payload) {
  const now = new Date().toISOString();
  const service = normalizeServicePackage({
    id: nanoid(),
    group_label: payload.group_label,
    name: payload.name,
    detail: payload.detail,
    price: payload.price,
    amount: payload.amount,
    features: payload.features,
    image: payload.image,
    badge: payload.badge,
    visible: payload.visible,
    sort_order: memory.servicePackages.length + 1,
    created_at: now,
    updated_at: now
  });

  if (supabase) {
    const { data, error } = await supabase.from('service_packages').insert(service).select().single();
    if (!error && data) {
      memory.servicePackages.push(normalizeServicePackage(data));
      return normalizeServicePackage(data);
    }
    if (error) console.warn(`Supabase service package create failed; using local memory fallback: ${error.message}`);
  }

  memory.servicePackages.push(service);
  return service;
}

async function updateServicePackage(serviceId, payload) {
  const service = memory.servicePackages.find((item) => item.id === serviceId);
  if (!service) return null;
  const update = normalizeServicePackage({
    ...service,
    ...payload,
    id: serviceId,
    updated_at: new Date().toISOString()
  });

  if (supabase) {
    const { data, error } = await supabase
      .from('service_packages')
      .update(update)
      .eq('id', serviceId)
      .select()
      .single();
    if (!error && data) {
      Object.assign(service, normalizeServicePackage(data));
      return normalizeServicePackage(data);
    }
    if (error) console.warn(`Supabase service package update failed; using local memory fallback: ${error.message}`);
  }

  Object.assign(service, update);
  return service;
}

async function deleteServicePackage(serviceId) {
  const before = memory.servicePackages.length;
  memory.servicePackages = memory.servicePackages.filter((service) => service.id !== serviceId);

  if (supabase) {
    const { error } = await supabase.from('service_packages').delete().eq('id', serviceId);
    if (error) console.warn(`Supabase service package delete failed; using local memory fallback: ${error.message}`);
  }

  return memory.servicePackages.length !== before;
}

async function patchFrontendSection(sectionId, payload) {
  const section = memory.frontendSections.find((item) => item.id === sectionId);
  if (!section) return null;
  const update = {
    visible: typeof payload.visible === 'boolean' ? payload.visible : section.visible,
    name: payload.name || section.name,
    sort_order: typeof payload.sort_order === 'number' ? payload.sort_order : (section.sort_order || 0),
    updated_at: new Date().toISOString()
  };

  if (supabase) {
    const { data, error } = await supabase
      .from('frontend_sections')
      .update(update)
      .eq('id', sectionId)
      .select()
      .single();
    if (!error && data) Object.assign(section, data);
    if (error) console.warn(`Supabase frontend section update failed; using local memory fallback: ${error.message}`);
  }

  Object.assign(section, update);
  return normalizeFrontendSection(section);
}

async function createFrontendItem(sectionId, payload) {
  const section = memory.frontendSections.find((item) => item.id === sectionId);
  if (!section) return null;
  const now = new Date().toISOString();
  const item = {
    id: nanoid(),
    section_id: sectionId,
    title: payload.title,
    body: payload.body || '',
    image: payload.image || '',
    video_url: payload.video_url || payload.videoUrl || '',
    sort_order: section.items.length + 1,
    created_at: now,
    updated_at: now
  };

  if (supabase) {
    const { data, error } = await supabase.from('frontend_content_items').insert(item).select().single();
    if (!error && data) {
      section.items.push(data);
      return data;
    }
    if (error) console.warn(`Supabase frontend item create failed; using local memory fallback: ${error.message}`);
  }

  section.items.push(item);
  return item;
}

async function updateFrontendItem(itemId, payload) {
  let section = null;
  let item = null;
  for (const candidate of memory.frontendSections) {
    const found = candidate.items.find((contentItem) => contentItem.id === itemId);
    if (found) {
      section = candidate;
      item = found;
      break;
    }
  }
  if (!section || !item) return null;

  const update = {
    title: payload.title || '',
    body: payload.body || '',
    image: payload.image || '',
    video_url: payload.video_url || payload.videoUrl || '',
    updated_at: new Date().toISOString()
  };

  if (supabase) {
    const { data, error } = await supabase
      .from('frontend_content_items')
      .update(update)
      .eq('id', itemId)
      .select()
      .single();
    if (!error && data) {
      Object.assign(item, data);
      return data;
    }
    if (error) console.warn(`Supabase frontend item update failed; using local memory fallback: ${error.message}`);
  }

  Object.assign(item, update);
  return item;
}

async function deleteFrontendItem(itemId) {
  let deleted = false;
  memory.frontendSections = memory.frontendSections.map((section) => {
    const nextItems = section.items.filter((item) => item.id !== itemId);
    if (nextItems.length !== section.items.length) deleted = true;
    return { ...section, items: nextItems };
  });

  if (supabase) {
    const { error } = await supabase.from('frontend_content_items').delete().eq('id', itemId);
    if (error) console.warn(`Supabase frontend item delete failed; using local memory fallback: ${error.message}`);
  }

  return deleted;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, database: supabase ? 'supabase' : 'local-memory' });
});

app.get('/api/frontend', async (_req, res) => {
  try {
    const [sections, services] = await Promise.all([getFrontendSections(), getServicePackages()]);
    res.json({ sections, services, serviceGroups: groupServicePackages(services) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/admin/frontend/sections/:sectionId', async (req, res) => {
  try {
    const section = await patchFrontendSection(req.params.sectionId, req.body);
    if (!section) return res.status(404).json({ error: 'Section not found.' });
    res.json(section);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/frontend/sections/:sectionId/items', async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required.' });
    const item = await createFrontendItem(req.params.sectionId, req.body);
    if (!item) return res.status(404).json({ error: 'Section not found.' });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/admin/frontend/items/:itemId', async (req, res) => {
  try {
    const item = await updateFrontendItem(req.params.itemId, req.body);
    if (!item) return res.status(404).json({ error: 'Content item not found.' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/admin/frontend/items/:itemId', async (req, res) => {
  try {
    const deleted = await deleteFrontendItem(req.params.itemId);
    if (!deleted) return res.status(404).json({ error: 'Content item not found.' });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/services', async (req, res) => {
  try {
    if (!req.body.name || !req.body.group_label) {
      return res.status(400).json({ error: 'Group and service name are required.' });
    }
    const service = await createServicePackage(req.body);
    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/admin/services/:serviceId', async (req, res) => {
  try {
    const service = await updateServicePackage(req.params.serviceId, req.body);
    if (!service) return res.status(404).json({ error: 'Service package not found.' });
    res.json(service);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/admin/services/:serviceId', async (req, res) => {
  try {
    const deleted = await deleteServicePackage(req.params.serviceId);
    if (!deleted) return res.status(404).json({ error: 'Service package not found.' });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/messages', async (req, res) => {
  try {
    const { name, email, phone, service, message } = req.body;
    if (!name || !phone || !message) {
      return res.status(400).json({ error: 'Name, phone, and message are required.' });
    }
    const row = await insertOrStore('messages', { name, email, phone, service, message, status: 'new' });
    res.status(201).json(row);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/customer/messages', async (req, res) => {
  try {
    const { messageId, name, email, phone, orderId, service, message, image } = req.body;
    if (messageId) {
      if (!message) return res.status(400).json({ error: 'Message is required.' });
      const reply = await addMessageReply(messageId, 'customer', message, image);
      return res.status(201).json(reply);
    }

    const lookupOrderId = String(orderId || '').trim().toUpperCase();
    let resolvedPhone = phone;
    let resolvedName = name;

    if ((!resolvedPhone || !resolvedName) && lookupOrderId) {
      const bookings = await listRows('bookings');
      const booking = bookings.find((item) => String(item.order_id || '').toUpperCase() === lookupOrderId);
      resolvedPhone = resolvedPhone || booking?.phone;
      resolvedName = resolvedName || booking?.name;
    }

    if (!resolvedName || !resolvedPhone || !message) {
      return res.status(400).json({ error: 'Name, phone, and message are required.' });
    }

    const row = await insertOrStore('messages', {
      name: resolvedName,
      email,
      phone: resolvedPhone,
      service: service || `Order ${lookupOrderId || 'chat'}`,
      message,
      status: 'new'
    });
    res.status(201).json(row);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/bookings', async (req, res) => {
  try {
    const { name, phone, vehicle, service, date, time } = req.body;
    if (!name || !phone || !vehicle || !service || !date || !time) {
      return res.status(400).json({ error: 'All booking fields are required.' });
    }
    const row = await insertOrStore('bookings', {
      name,
      phone,
      vehicle,
      service,
      date,
      time,
      status: 'pending',
      total: 0,
      order_id: createOrderId()
    });
    res.status(201).json(row);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/customer/portal', async (req, res) => {
  try {
    const phone = normalizePhone(req.query.phone);
    const orderId = String(req.query.orderId || '').trim().toUpperCase();
    if (!phone && !orderId) return res.status(400).json({ error: 'Phone number or order ID is required.' });

    const [messages, bookings] = await Promise.all([listRows('messages'), listRows('bookings')]);
    const customerBookings = bookings.filter((booking) => {
      const phoneMatches = phone && normalizePhone(booking.phone) === phone;
      const orderMatches = orderId && String(booking.order_id || '').toUpperCase() === orderId;
      return phoneMatches || orderMatches;
    });
    const customerPhones = new Set(customerBookings.map((booking) => normalizePhone(booking.phone)).filter(Boolean));
    if (phone) customerPhones.add(phone);
    const customerMessages = messages.filter((message) => customerPhones.has(normalizePhone(message.phone)));

    res.json({
      bookings: customerBookings,
      messages: customerMessages,
      replies: repliesForMessages(customerMessages)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/admin/bookings/:bookingId', async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: 'Status is required.' });
    const booking = await updateBookingStatus(req.params.bookingId, status);
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/messages/:messageId/replies', async (req, res) => {
  try {
    const { text, image } = req.body;
    if (!text && !image) return res.status(400).json({ error: 'Reply text or image is required.' });
    const reply = await addMessageReply(req.params.messageId, 'admin', text || '', image);
    res.status(201).json(reply);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/overview', async (_req, res) => {
  try {
    const [messages, bookings] = await Promise.all([listRows('messages'), listRows('bookings')]);
    const orders = memory.orders;
    const paidRevenue = bookings.reduce((sum, booking) => sum + Number(booking.total || 0), 0) + orders.reduce((sum, order) => sum + order.total, 0);
    const today = new Date().toISOString().slice(0, 10);

    res.json({
      summary: {
        revenue: paidRevenue,
        pendingBookings: bookings.filter((booking) => booking.status === 'pending').length,
        todayBookings: bookings.filter((booking) => booking.date === today).length,
        unreadMessages: messages.filter((message) => message.status === 'new').length
      },
      messages,
      replies: repliesForMessages(messages),
      bookings,
      orders
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Finesse API running on http://localhost:${port}`);
});
