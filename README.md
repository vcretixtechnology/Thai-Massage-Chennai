# Thai Massage Chennai

Static website (Cloudflare Workers Static Assets) with a Supabase backend.

## Develop and build
    npm install
    npm run dev       # local preview
    npm run build     # output in site/dist

## Publish
Cloudflare builds the production site from `main` with `npm run build` and publishes only `site/dist` using `npx wrangler deploy`. The primary URL is https://thaimassagechennai.in/.

Edit the shared HTML in `layout.html`, page content in `pages.cjs` and metadata in `seo.cjs`. Run `node pages.cjs` to regenerate the HTML, sitemap and robots.txt before committing. The owner area and empty treatment route are excluded from the sitemap.

## Set the owner password (client, once)
1. Supabase dashboard, project "Thai Massage Chennai": Authentication > Users > Add user > Create new user.
   Enter the owner's email and a new password, with "Auto Confirm User" ticked.
2. SQL Editor, using the same email:

       insert into public.owners (user_id)
       select id from auth.users where email = 'OWNER_EMAIL_HERE';

3. Recommended: under Authentication sign-in settings, turn off new user sign-ups.
4. Sign in at `/admin.html` on the website.

## Keys
Only the Supabase *publishable* key is in the code. It is meant to be public; row level security protects the data.
Never commit a secret or `service_role` key.

## Spam protection
A hidden trap field and a 3 second minimum on the form, plus database limits: no repeat of the same
number, date and time within a day, 3 requests per mobile number a day, 20 requests an hour overall.

## Email alert for new bookings (to be set up)
Not configured yet. One way: a Supabase Database Webhook on `INSERT` into `bookings` calling an Edge Function
that sends the email through a provider such as Resend. Keep the provider API key in Edge Function secrets,
never in this repository.
