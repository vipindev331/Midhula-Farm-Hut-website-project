# Midhula Farm Hut

Website for **Midhula Farm Hut**, a family-run ornamental and edible fish farm in Chembuchira, Thrissur, Kerala. It sells guppies, swordtails, fry and fish food, and ships across India.

**Live site:** https://midhula-farm-hut-two.vercel.app/

**Admin panel:** https://midhula-farm-hut-two.vercel.app/admin (sign-in required)

## Website

| Page | What it shows |
| --- | --- |
| Home (`/`) | Hero with an animated pond, a strip of trust points, featured fish, the farm's story, Instagram posts, YouTube videos, how to order, and the farm's location |
| Products (`/products`) | All fish and products, with category filters and search |
| Product detail (`/products/[slug]`) | Photos, description, price, stock status and an add-to-cart button |

Features:

- **WhatsApp ordering.** Visitors add fish to a cart, which is saved in their browser. The cart then opens WhatsApp with the order already written out, ready to send to the farm.
- **English and Malayalam.** A language toggle switches the site text, product names and descriptions.
- **Live content.** Products, categories, Instagram posts, videos and contact details come from Supabase. The homepage refreshes at most once a minute, so admin changes show without a redeploy. If Supabase is not set up, the site falls back to the static content in `content/`.
- **SEO.** Includes a sitemap, robots.txt, Open Graph preview images and local-business structured data.
- **Responsive and accessible.** Built mobile first, with scroll-reveal animations that respect reduced-motion settings.

## Admin panel

The farm owner manages the site at `/admin`. Only users with the `admin` role in Supabase can sign in, and public sign-up is turned off.

| Section | What the owner can do |
| --- | --- |
| Dashboard | See counts of products and categories, and of products that are on the homepage, low in stock or out of stock |
| Products | Add, edit and delete products: English and Malayalam names and descriptions, price and unit, stock status, category, photos, and whether the product shows on the homepage |
| Categories | Add, edit, delete and reorder categories such as Guppy, Swordtail, Fry and Fish food |
| Site details | Edit the farm's name, tagline, description, WhatsApp number and link, email, address, and Google Maps and directions links |
| Instagram | Manage the posts in the homepage Instagram section (up to 6) |
| YouTube | Manage the videos in the homepage YouTube section (up to 6) |
| Follow us | Manage the social media links in the footer |

Photos are resized and converted to WebP in the browser before upload, then stored in Supabase Storage. The panel also has password reset by email. Saved changes show on the website straight away.

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router) with React 19 and TypeScript
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Supabase](https://supabase.com/) for the database, authentication and image storage
- Hosted on [Vercel](https://vercel.com/)

## Run locally

Requires Node.js 22.12 or later.

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase URL and publishable key
npm run dev
```

Open http://localhost:3000.

## Database setup

1. Create a Supabase project.
2. In the Supabase SQL Editor, run the files in `supabase/migrations/` in order, from `0001` to `0005`.
3. Under **Authentication**, turn off "Allow new users to sign up". Then add the owner as a user and give them the admin role. The steps are in the comments at the top of `0001_initial_schema.sql`.
4. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to `.env.local` and to Vercel's environment variables. Never add the secret or service-role key.

## Deployment

The site is deployed on Vercel at https://midhula-farm-hut-two.vercel.app/.
