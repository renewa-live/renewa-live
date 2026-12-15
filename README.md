# ReneweA

The website and admin console for [renewa.live](https://renewa.live). React, TypeScript, Tailwind and Vite, with Supabase for data and sign-in. Vercel hosts it.

## Run it

```bash
npm install
npm run dev     # uses your database: copy .env.example to .env.local first
npm run demo    # sample data only, nothing is saved; admin password is "demo"
npm run build   # type-checks and builds to dist/
npm run test:db # checks the database access rules
```

## First-time setup

Do these in order.

1. **Database.** In Supabase, open SQL Editor, paste all of `supabase/schema.sql` and run it. It keeps existing rows and figures, and is safe to run again.
2. **Your admin login.** In Supabase, go to Authentication → Users → Add user, with a strong password. Then run `supabase/make-admin.sql` with that email.
3. **Vercel.** Import this repository at [vercel.com/new](https://vercel.com/new), or connect it under your existing project's Settings → Git. Build settings come from `vercel.json`. Add two environment variables from Supabase → Project Settings → API: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

After that, every push to `main` goes live and every other branch gets its own preview link.

If sign-in fails, run `supabase/check-admin.sql`. It shows which accounts exist, whether they are confirmed and who is an admin.

## Admin console

Sign in at `/login`.

| Section | What it does |
| --- | --- |
| Overview | Progress to the target, what needs attention, weekly weights, mix of materials |
| Collections | Log a weighed batch. The public total updates by itself. Download as CSV |
| Volunteers | Search, change status, read applications. Approving someone adds one to the public count |
| Initiatives | The same, for schools, offices and buildings that register |
| Activity | The last 200 changes |
| Settings | Edit the figures on the public site, change your password |

## Where things are

- `src/components` the public pages
- `src/fx` graphics: `Particles.tsx` and `shapes.ts` (the 3D particle shapes), `Scenes.tsx` (animated scenes on the Methods, Toolkit and home cards), `Scenery.tsx` (truck, trees, landscape, floating items)
- `src/styles/fx.css` every animation. People who ask their device for less motion get a still version
- `src/admin` the console
- `src/lib/supabase.ts` every database call
- `supabase/schema.sql` tables and access rules
