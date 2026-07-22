import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { nanoid } from 'nanoid';

async function main() {
  const supabaseUrlRaw = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrlRaw || !key) {
    console.error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in environment (.env). Aborting.');
    process.exit(1);
  }
  const supabaseUrl = supabaseUrlRaw.replace(/\/rest\/v1\/?$/, '');
  const supabase = createClient(supabaseUrl, key);

  // import content module
  const contentPath = path.join(process.cwd(), 'client', 'src', 'data', 'content.js');
  if (!fs.existsSync(contentPath)) {
    console.error('content.js not found at', contentPath);
    process.exit(1);
  }

  const content = await import('file://' + contentPath);
  const { packageGroups, services, reviews, locations, merch, offers, videos, posts, setupPoints, faqs } = content;

  try {
    // Upsert service packages (create ids like svc_1_1 to match schema)
    const serviceRows = (packageGroups || []).flatMap((group, gi) =>
      (group.packages || []).map((svc, si) => ({
        id: `svc_${gi + 1}_${si + 1}`,
        group_label: group.label || 'Services',
        name: svc.name,
        detail: svc.detail || '',
        price: svc.price || '',
        amount: Number(svc.amount || 0),
        features: svc.features || [],
        image: svc.image || '',
        badge: svc.badge || '',
        visible: true,
        sort_order: gi * 100 + si + 1
      }))
    );

    if (serviceRows.length) {
      console.log(`Upserting ${serviceRows.length} service_packages...`);
      const { error: svcErr, data: svcData } = await supabase.from('service_packages').upsert(serviceRows, { onConflict: 'id' }).select();
      if (svcErr) throw svcErr;
      console.log('service_packages upserted:', svcData?.length || 0);
    }

    // Build frontend content items from the other arrays
    const items = [];

    if (reviews && reviews.length) {
      reviews.forEach((r, i) => items.push({
        id: `reviews_${i + 1}`,
        section_id: 'reviews',
        title: r.name,
        body: r.text,
        image: '',
        video_url: '',
        sort_order: i + 1
      }));
    }

    if (locations && locations.length) {
      locations.forEach((loc, i) => items.push({
        id: `locations_${i + 1}`,
        section_id: 'locations',
        title: loc.name,
        body: `${loc.address}${loc.hours ? ' - ' + loc.hours : ''}`,
        image: '',
        video_url: '',
        sort_order: i + 1
      }));
    }

    if (merch && merch.length) {
      merch.forEach((m, i) => items.push({
        id: `merch_${i + 1}`,
        section_id: 'merch',
        title: m.item,
        body: m.price,
        image: '',
        video_url: '',
        sort_order: i + 1
      }));
    }

    if (offers && offers.length) {
      offers.forEach((o, i) => items.push({
        id: `offers_${i + 1}`,
        section_id: 'offers',
        title: o,
        body: '',
        image: '',
        video_url: '',
        sort_order: i + 1
      }));
    }

    if (videos && videos.length) {
      videos.forEach((v, i) => items.push({
        id: `videos_${i + 1}`,
        section_id: 'videos',
        title: v,
        body: '',
        image: '',
        video_url: '',
        sort_order: i + 1
      }));
    }

    if (posts && posts.length) {
      posts.forEach((p, i) => items.push({
        id: `blog_${i + 1}`,
        section_id: 'blog',
        title: p.title,
        body: p.tag || '',
        image: '',
        video_url: '',
        sort_order: i + 1
      }));
    }

    if (setupPoints && setupPoints.length) {
      setupPoints.forEach((s, i) => items.push({
        id: `setup_${i + 1}`,
        section_id: 'setup',
        title: s[0],
        body: s[1] || '',
        image: '',
        video_url: '',
        sort_order: i + 1
      }));
    }

    if (faqs && faqs.length) {
      faqs.forEach((f, i) => items.push({
        id: `faq_${i + 1}`,
        section_id: 'faq',
        title: f[0],
        body: f[1] || '',
        image: '',
        video_url: '',
        sort_order: i + 1
      }));
    }

    // Insert items in batches
    if (items.length) {
      console.log(`Upserting ${items.length} frontend_content_items...`);
      const { error: insertErr, data: insertData } = await supabase.from('frontend_content_items').upsert(items, { onConflict: 'id' }).select();
      if (insertErr) throw insertErr;
      console.log('frontend_content_items upserted:', insertData?.length || 0);
    }

    // Ensure frontend_sections exist (id,name,visible,sort_order)
    const sections = [
      { id: 'hero', name: 'Hero', visible: true, sort_order: 1 },
      { id: 'services', name: 'Services', visible: true, sort_order: 2 },
      { id: 'setup', name: 'Mobile Setup', visible: true, sort_order: 3 },
      { id: 'booking', name: 'Online Booking', visible: true, sort_order: 4 },
      { id: 'track', name: 'Track Booking & Chat', visible: true, sort_order: 5 },
      { id: 'reviews', name: 'Reviews', visible: true, sort_order: 6 },
      { id: 'locations', name: 'Locations', visible: true, sort_order: 7 },
      { id: 'difference', name: 'Why Choose Finesse', visible: true, sort_order: 8 },
      { id: 'merch', name: 'Merch', visible: true, sort_order: 9 },
      { id: 'gift-cards', name: 'Gift Cards', visible: true, sort_order: 10 },
      { id: 'offers', name: 'Offers', visible: true, sort_order: 11 },
      { id: 'videos', name: 'Videos', visible: true, sort_order: 12 },
      { id: 'blog', name: 'Blog', visible: true, sort_order: 13 },
      { id: 'faq', name: 'FAQ', visible: true, sort_order: 14 },
      { id: 'contact', name: 'Contact', visible: true, sort_order: 15 }
    ];

    console.log('Ensuring frontend_sections exist...');
    const { error: secErr, data: secData } = await supabase.from('frontend_sections').upsert(sections, { onConflict: 'id' }).select();
    if (secErr) throw secErr;
    console.log('frontend_sections upserted or present:', secData?.length || 0);

    console.log('Seeding complete. Removing client/src/data folder...');
    const dataDir = path.join(process.cwd(), 'client', 'src', 'data');
    if (fs.existsSync(dataDir)) {
      fs.rmSync(dataDir, { recursive: true, force: true });
      console.log('Removed', dataDir);
    } else {
      console.log('Data directory not found at', dataDir);
    }

    console.log('All done.');
    process.exit(0);
  } catch (err) {
    console.error('Error during seeding:', err.message || err);
    process.exit(1);
  }
}

main();
