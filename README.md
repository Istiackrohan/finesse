# Finesse Auto Studio

React + Express service website and admin panel for Finesse Auto Studio.

## Run Locally

```bash
npm install
npm run dev
```

Open:

- Public website: `http://localhost:5173/`
- Admin panel: `http://localhost:5173/admin`
- API health: `http://localhost:5050/api/health`

## Supabase Setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. Copy `.env.example` to `.env`.
4. Fill in `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
5. Restart `npm run dev`.

Without Supabase credentials, the Express API uses in-memory sample data so the site still works locally.

## Included

- Service website with services, reviews, locations, merch, offers, videos, blog, contact, and online booking.
- Express API for messages, bookings, health, and admin overview.
- Admin dashboard for messages, financial summary, schedule timeline, merch orders, and operations.
- Brand assets from `Logo.jpg` and `Insta_QR.jpg`.
