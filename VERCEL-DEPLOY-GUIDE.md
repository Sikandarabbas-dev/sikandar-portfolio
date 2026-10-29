# Sikandar Portfolio — Vercel + Supabase deployment

This package preserves the existing static HTML/CSS/JS design and Admin Panel UI, replaces the PHP API with Vercel Node.js functions, and uses Supabase for persistent content/project storage and image uploads.

## Before starting
- You need your existing domain.
- Create free accounts at GitHub, Vercel, and Supabase.
- This conversion requires configuring Supabase once. Do not deploy and assume the Admin Panel is ready until the test checklist below passes.

## 1. Create the Supabase backend
1. Create a new project in Supabase.
2. Open **SQL Editor**, paste the entire `SUPABASE-SETUP.sql` file, and run it.
3. Open **Storage** and create a bucket named `portfolio-images`.
4. Set `portfolio-images` to **Public** so public portfolio pages can display uploaded image URLs. Do not expose the Supabase service-role key in any browser JavaScript.

## 2. Upload this project to GitHub
1. Extract this ZIP on your computer.
2. Create a new GitHub repository, for example `sikandar-portfolio`.
3. Upload the **contents** of the extracted folder, not an extra enclosing folder.
4. Confirm `index.html`, `package.json`, `vercel.json`, `api/`, `admin/`, `js/`, `css/`, and `data/` are at repository root.

## 3. Import into Vercel
1. In Vercel, choose **Add New → Project** and import your GitHub repository.
2. Framework preset: **Other**. Root directory: `./`.
3. Deploy. If Vercel prompts for environment variables before deployment, add the variables below first.

## 4. Add Vercel environment variables
In Vercel → Project → Settings → Environment Variables, add all of these for Production (and Preview if you want preview deployments to have a working admin):

- `SUPABASE_URL` — Supabase Project URL (Project Settings → API).
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service-role/secret key. Server-side only; NEVER use a `NEXT_PUBLIC_` prefix and never paste it into frontend files.
- `ADMIN_USERNAME` — your desired initial admin username, e.g. `sikandaradmin`.
- `ADMIN_PASSWORD` — a unique strong initial password (12+ characters recommended).
- `ADMIN_TOKEN_SECRET` — a long random secret (at least 32 random characters).

After adding/changing variables, redeploy from Vercel → Deployments → Redeploy.

The first successful admin API request creates the initial admin record in Supabase. Keep the initial username/password safe. After login, use Admin Panel → Security to change credentials if desired.

## 5. Connect your existing domain
1. Vercel → Project → Settings → Domains → add your domain (both apex and `www` if you use both).
2. At your domain registrar, add exactly the DNS records Vercel displays. Do not guess DNS values; they can differ by domain setup.
3. Wait until Vercel reports the domain is configured and HTTPS is active.

## 6. Admin Panel
Open `https://YOUR-DOMAIN/admin/` and log in with `ADMIN_USERNAME` and `ADMIN_PASSWORD`.

## 7. Test before announcing the site
- Log in and log out.
- Change one text field and press **Save changes**.
- Refresh the public homepage and confirm the changed text appears.
- Upload a profile image; confirm it appears on the public site.
- Add a draft project and confirm it is hidden from the public Work page.
- Publish the project and confirm it appears on the Work page.
- Open its case study.
- Change the theme/font, refresh, and confirm it persists.
- Change the admin password, log in again, and confirm it works.

## Important limitations
- This package provides the existing Admin Panel controls for the fields/lists already built into the site, plus project/case-study management.
- A true drag-and-drop page builder that lets you create arbitrary new section types/layouts is not part of the original UI and is not added by this migration. Existing supported content, lists, images, projects, themes and fonts can be edited. A fully free-form section builder would be a separate development feature.
- Uploaded image deletion from a field removes its reference from the site; it does not automatically delete the old file from Supabase Storage.
- Free-tier service quotas and policies can change. Keep backups of your GitHub repository and export your Supabase data periodically.
