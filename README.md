# Hotel Website Template

A free, responsive hotel website template built with TanStack Start, React, TypeScript, Tailwind CSS and shadcn/ui.

**[Live demo](https://nexode.org/demo/hotel-resort)** | [More templates](https://nexode.org/templates)

## Features
- Fully responsive (phone, tablet, desktop)
- Home, rooms, room details, booking, about and contact pages
- Booking flow and admin panel (demo: data is stored in the browser, no backend)
- Reusable UI components (shadcn/ui)
- Typed code and basic tests (Vitest)

## Before going live
This template is a front-end starter. To use it for a real hotel you need to:
- Connect the booking form to a backend or database (for example Supabase) and send email notifications.
- Replace the demo admin password with real authentication.
- Edit `src/lib/hotel.ts` with the real hotel name, rooms, prices and contact details.

## Getting started
You need [Node.js](https://nodejs.org) 18 or newer.

1. Download or clone this repo.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open the address shown in the terminal.

5. (Optional) To use the admin page, copy .env.example to .env and set a password in it. This is for demo use only
   
## Build for production
```bash
npm run build
```
Deploy to Cloudflare, Netlify or Vercel.

## Project structure
- `src/routes/` - pages (home, rooms, book, about, contact, admin)
- `src/components/` - site layout, room card and UI components
- `src/lib/hotel.ts` - hotel name, rooms and prices
- `src/assets/` - images (replace with your own)
- `src/styles.css` - colours and global styles

## Customise
1. Edit the hotel details and rooms in `src/lib/hotel.ts`.
2. Replace the images in `src/assets/`.
3. Change colours and fonts in `src/styles.css`.

## Run the tests
```bash
npm test
```

## License
MIT. Free to use for personal and client projects. Please keep the license file.

## Want more?
Find more ready-made website templates and a free site builder at **[nexode.org](https://nexode.org)**.
