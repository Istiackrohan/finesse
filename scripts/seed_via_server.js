import fs from 'fs';
import path from 'path';
import 'dotenv/config';

async function main() {
  const serverUrl = process.env.LOCAL_API_URL || 'http://localhost:5050';
  const contentPath = path.join(process.cwd(), 'client', 'src', 'data', 'content.js');
  if (!fs.existsSync(contentPath)) {
    console.error('content.js not found at', contentPath);
    process.exit(1);
  }

  const content = await import('file://' + contentPath);
  const { packageGroups, reviews, locations, merch, offers, videos, posts, setupPoints, faqs } = content;

  try {
    // Post services
    if (packageGroups && packageGroups.length) {
      console.log('Posting service packages to API...');
      for (const group of packageGroups) {
        for (const svc of group.packages) {
          const payload = {
            group_label: group.label,
            name: svc.name,
            detail: svc.detail,
            price: svc.price,
            amount: svc.amount,
            features: svc.features,
            image: svc.image,
            badge: svc.badge || '',
            visible: true
          };
          const res = await fetch(`${serverUrl}/api/admin/services`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (!res.ok) {
            const text = await res.text();
            console.error('Failed to create service', svc.name, res.status, text);
          } else {
            process.stdout.write('.');
          }
        }
      }
      console.log('\nServices posted.');
    }

    // Helper to post content items
    async function postItem(sectionId, body) {
      const res = await fetch(`${serverUrl}/api/admin/frontend/sections/${sectionId}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!res.ok) {
        const t = await res.text();
        console.error('Failed to create content item for', sectionId, res.status, t);
      } else {
        process.stdout.write('.');
      }
    }

    if (reviews && reviews.length) {
      console.log('Posting reviews...');
      for (const r of reviews) await postItem('reviews', { title: r.name, body: r.text });
      console.log('\nReviews posted.');
    }

    if (locations && locations.length) {
      console.log('Posting locations...');
      for (const loc of locations) await postItem('locations', { title: loc.name, body: `${loc.address}${loc.hours ? ' - ' + loc.hours : ''}` });
      console.log('\nLocations posted.');
    }

    if (merch && merch.length) {
      console.log('Posting merch...');
      for (const m of merch) await postItem('merch', { title: m.item, body: m.price });
      console.log('\nMerch posted.');
    }

    if (offers && offers.length) {
      console.log('Posting offers...');
      for (const o of offers) await postItem('offers', { title: o });
      console.log('\nOffers posted.');
    }

    if (videos && videos.length) {
      console.log('Posting videos...');
      for (const v of videos) await postItem('videos', { title: v });
      console.log('\nVideos posted.');
    }

    if (posts && posts.length) {
      console.log('Posting blog posts...');
      for (const p of posts) await postItem('blog', { title: p.title, body: p.tag || '' });
      console.log('\nPosts posted.');
    }

    if (setupPoints && setupPoints.length) {
      console.log('Posting setup points...');
      for (const s of setupPoints) await postItem('setup', { title: s[0], body: s[1] || '' });
      console.log('\nSetup points posted.');
    }

    if (faqs && faqs.length) {
      console.log('Posting FAQs...');
      for (const f of faqs) await postItem('faq', { title: f[0], body: f[1] || '' });
      console.log('\nFAQs posted.');
    }

    // Remove data folder
    const dataDir = path.join(process.cwd(), 'client', 'src', 'data');
    if (fs.existsSync(dataDir)) {
      fs.rmSync(dataDir, { recursive: true, force: true });
      console.log('Removed', dataDir);
    } else {
      console.log('Data directory not found at', dataDir);
    }

    console.log('Seeding via server API complete.');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding via server:', err);
    process.exit(1);
  }
}

main();
