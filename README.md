# Wedding Shots

Guest photo sharing MVP for a wedding. Guests scan a QR code, upload photos from camera or gallery, and photos appear in a public gallery. Admins can hide photos and export active photos as a ZIP.

## Setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. Create a public storage bucket named `wedding-photos`.
4. Copy `.env.example` to `.env.local` and fill the values.
5. Install dependencies and run the app:

```bash
npm install
npm run dev
```

`npm run dev` now binds to `0.0.0.0`, so the app is reachable from other devices on the same network. To open it from a phone over the internet, start a tunnel to port 3000:

```bash
ngrok http 3000
```

Use the HTTPS forwarding URL ngrok prints in your phone browser.

## Deploy

Deploy to Vercel and add the same environment variables. Point the wedding QR code to the deployed `/` URL.
