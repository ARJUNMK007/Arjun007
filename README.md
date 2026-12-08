# Ibn Sina Pro Care Clinic — Website & Admin

The clinic's website, online booking and admin dashboard, built with **Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Framer Motion · GSAP ScrollTrigger · Lucide · React Hook Form · Zod**, ready for **PostgreSQL/Prisma, Cloudinary and the Meta WhatsApp Cloud API**.

All clinic content (about, vision, goal, values, the 8 departments and their services, the 13 doctors, contact details, logo and photos) comes from the official clinic profile. Anything the profile doesn't contain is shown as a clearly labelled placeholder rather than invented (see *Content still needed* below).

---

## Quick start

```bash
npm install
cp .env.example .env.local      # then edit values
npm run dev                     # http://localhost:3000
```

- Website: `http://localhost:3000` · Arabic homepage: `/ar`
- Admin: `http://localhost:3000/admin`. In development, if `ADMIN_PASSWORD_HASH` is empty, sign in with **admin@example.com / admin123**. That shortcut is switched off automatically in production.
- Set `DEMO_DATA=true` in `.env.local` to seed ten clearly-labelled sample appointments into the local store.

Production build: `npm run build && npm start`.

## What's included

### Website (`src/app/(site)`)
| Route | Page |
|---|---|
| `/` | Home: hero, trust figures, about, departments, doctors, services tabs, facilities, packages, values, gallery, articles, appointment CTA |
| `/ar` | Arabic homepage (RTL, IBM Plex Sans Arabic) |
| `/about` | Story, vision & goal, values, sustainable care |
| `/departments`, `/departments/[slug]` | All departments + a detail page for each (services, team, related departments) |
| `/doctors`, `/doctors/[slug]` | Filterable, searchable directory + profile pages |
| `/services` | Every service by department |
| `/facilities` | Emergency, radiology, laboratory, dental, residency screening |
| `/packages` | Package cards + comparison table (prices "to be confirmed" until set in admin) |
| `/gallery` | Masonry gallery, category filters, keyboard-accessible lightbox |
| `/blog` | Article list with category filter (draft topics) |
| `/contact` | Contact cards, validated contact form, directions |
| `/book` | Appointment booking (see below) |

SEO: per-page metadata and Open Graph, JSON-LD (MedicalClinic / Physician), `sitemap.xml`, `robots.txt`, semantic headings, `next/image` optimisation (AVIF/WebP, lazy loading).

### Appointment booking
- React Hook Form + Zod, with the **same schema validated on the server** (`src/lib/validation.ts`).
- Saudi mobile numbers are normalised (`05…`, `+966…`, `00966…`).
- The doctor list depends on the chosen department; links like `/book?doctor=ayaz` or `/book?department=dental` prefill the form.
- Real availability from `/api/availability`: working days and hours, slot length, booking window, minimum notice, blocked dates and a per-slot capacity, all set in Admin.
- Loading, error and success states; a reference number such as `ISPC-261208-4821`; status **PENDING** until an admin approves (or APPROVED when auto-approve is on).
- Spam protection: honeypot field and per-IP rate limiting.

### Admin (`/admin`, protected)
Dashboard (summary cards, request trends chart, today's appointments, recent requests, department stats, quick actions) · **Appointments** (status tabs, search, department filter, pagination, CSV export, approve/reject/reschedule/cancel with confirmation dialogs, a details drawer with an activity timeline, toasts, empty and loading states) · **Doctors** (photo upload, specialisation, qualifications, biography, publish/hide) · **Departments** (image, descriptions, publish/unpublish with confirmation) · **Website content** (homepage hero in EN/AR, show/hide homepage sections, package prices, plus views of services, gallery, blog and contact details) · **Appointment settings** · **WhatsApp settings** (workflow, connection status, notification switches, template editor with live preview, test message) · **Admin users** · **Settings** (system status checklist).

Collapsible sidebar (remembered), ⌘K search, notifications menu (pending requests), profile menu with sign-out, responsive down to phone width.

Admin edits are live on the website: published flags, doctor bios and qualifications, department text and images, hero text, hidden sections and package prices.

## Architecture

```
src/
  app/(site)/…          public pages
  app/admin/login       sign-in
  app/admin/(panel)/…   admin pages (server components load data, client managers handle interactions)
  app/api/…             route handlers (see below)
  components/site       Header, Footer, BookingForm, GalleryGrid, ServicesTabs, …
  components/admin      AdminShell, AppointmentsManager, DoctorsManager, … , shared UI (Modal, Drawer, Toast)
  components/motion.tsx Reveal (Framer Motion), Counter / Parallax / ImageReveal (GSAP ScrollTrigger)
  lib/clinic.ts         clinic content – single source of truth
  lib/validation.ts     Zod schemas shared by client and server
  lib/repository/       storage: file store (default) or Prisma/PostgreSQL
  lib/appointments.ts   booking + status-change rules + notifications
  lib/availability.ts   slot calculation in Asia/Riyadh time
  lib/whatsapp.ts       Meta WhatsApp Cloud API client (server only)
  lib/auth*.ts          signed-cookie sessions (jose) + scrypt password check
  middleware.ts         protects /admin and /api/admin
prisma/schema.prisma    PostgreSQL schema
```

### API
| Method & path | Access | Purpose |
|---|---|---|
| `GET /api/availability` | public | bookable days and slots |
| `POST /api/appointments` | public | create a request (validated, rate-limited) |
| `POST /api/contact` | public | contact form (validated, logged; connect your email/CRM here) |
| `GET /api/appointments` | admin | list |
| `GET/PATCH /api/appointments/[id]` | admin | details / approve, reject, reschedule, cancel (state rules enforced) |
| `POST /api/admin/login`, `/logout` | – | sessions |
| `GET/PUT /api/admin/settings` | admin | appointment settings |
| `GET/PUT /api/admin/whatsapp`, `POST /api/admin/whatsapp/test` | admin | WhatsApp settings / test |
| `PUT /api/admin/doctors/[slug]`, `/departments/[slug]`, `GET/PUT /api/admin/content` | admin | content edits |
| `POST /api/admin/upload-signature` | admin | signed Cloudinary upload (secret stays on the server) |
| `GET/POST /api/whatsapp/webhook` | Meta | webhook verification + delivery receipts (signature checked) |

## Going to production

1. **Database.** Create a PostgreSQL database (Neon, Supabase, RDS, Vercel Postgres…), set `DATABASE_URL`, then run:
   ```bash
   npm run db:generate && npm run db:push
   ```
   When `DATABASE_URL` is set, the app uses Prisma automatically. Without it, data goes to a JSON file in `.data/`. That's fine locally, but **not on serverless hosts**, where the file system is temporary.
2. **Admin login.** Set `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` (create it with `npm run hash-password -- "a strong password"`) and `AUTH_SECRET` (`openssl rand -base64 48`).
3. **Cloudinary.** Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` to enable photo uploads in Admin.
4. **WhatsApp Cloud API.**
   - In Meta Business Manager, register the number and create the templates (names must match Admin › WhatsApp settings, e.g. `appointment_confirmed`), then wait for approval.
   - Set `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID`, `WHATSAPP_ADMIN_NUMBER`, `WHATSAPP_APP_SECRET` and `WHATSAPP_WEBHOOK_VERIFY_TOKEN`.
   - Point the webhook to `https://<your-domain>/api/whatsapp/webhook`.
   - Until it's configured, notifications are skipped and logged on each appointment's timeline, so nothing fails.
   - The 24-hour reminder needs a scheduled job (e.g. Vercel Cron) calling a small endpoint; the template and setting already exist.
5. Set `NEXT_PUBLIC_SITE_URL` to the live domain (used by the sitemap, robots and Open Graph tags).

Deploys as-is to Vercel or any Node host (`npm run build && npm start`).

## Content still needed from the clinic
- **Doctors' qualifications and biographies.** Not in the profile; they show as placeholders until added in Admin › Doctors.
- **Opening hours.** Booking defaults to 09:00–21:00 daily as a placeholder. Set the real hours in Admin › Appointment settings.
- **Package prices and final inclusions.** Shown as "To be confirmed".
- **Blog articles.** Six draft topics, to be written and medically reviewed.
- **Please confirm:**
  - that the WhatsApp number is the same as the phone line (0506071555);
  - which platform each social handle belongs to;
  - the departments for the general surgeon, the pediatrician and the two general practitioners (currently grouped under General Medicine & Emergency);
  - the Arabic hero supporting sentence (translated from the English).
- **Photography.** Photos are taken from the clinic profile; on-site photography will look better.

## Next steps
- Store doctors, departments, gallery and articles as full database records (create and delete from Admin; today they come from `src/lib/clinic.ts` with editable fields).
- Multiple admin users with roles (the `AdminUser` table is already in the schema).
- Full Arabic version of every page (today: Arabic homepage, Arabic names throughout, RTL-ready styles).
- Email notifications and a CRM hook for the contact form.
