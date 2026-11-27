# NER FLOODS - Supabase Authentication & Database Setup

This guide walks you through setting up Supabase for the **NER FLOODS** platform.

---

## 1. Create a Supabase Project

1. Visit [supabase.com](https://supabase.com) and sign in or create an account.
2. Click **New Project**.
3. Set your project details:
   - **Name**: `NER-Floods`
   - **Database Password**: Choose a strong password and save it securely.
   - **Region**: Choose the closest region (e.g. `South Asia (Mumbai)`).
4. Wait for the project initialization to complete (~1-2 minutes).

---

## 2. Execute SQL Database Migrations

1. In your Supabase Dashboard, click **SQL Editor** from the left navigation menu.
2. Click **New Query**.
3. Open [`supabase/schema.sql`](./schema.sql), copy its entire contents, and paste it into the editor.
4. Click **Run**.
5. You should see `Success. No rows returned`.

### What this schema sets up:
- `public.profiles` table linked with a Foreign Key to `auth.users(id)` with cascading deletes.
- Automatic creation of user profiles via a database trigger (`on_auth_user_created`).
- **Row-Level Security (RLS)** ensuring users can only read and update their own profile data.
- Controlled role assignments (`citizen`, `responder`, `admin`).
- Safe emergency responder status provisioning (initial status is `pending` approval for responders).

---

## 3. Retrieve Environment Variables

1. In your Supabase Dashboard, click **Project Settings** (gear icon) -> **API**.
2. Find the following values:
   - **Project URL**: `https://xxxxxxxxxxxxxxxxxxxx.supabase.co`
   - **Project API Keys**: Copy the **`anon` / `public`** key.
   - ⚠️ **NEVER** use or copy the `service_role` secret key into your frontend code.
3. In your local repository root, create a `.env` file (which is git-ignored):
   ```env
   VITE_SUPABASE_URL=https://xxxxxxxxxxxxxxxxxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

---

## 4. Email Auth Settings (Optional / Recommended)

1. In Supabase Dashboard, navigate to **Authentication** -> **URL Configuration**.
2. Set **Site URL** to:
   - For local development: `http://localhost:5173/NER-Floods/`
   - For GitHub Pages: `https://madhav-koyya.github.io/NER-Floods/`
3. Add redirect URLs under **Redirect URLs**:
   - `http://localhost:5173/NER-Floods/`
   - `https://madhav-koyya.github.io/NER-Floods/`
4. If testing registrations without waiting for email confirmations, you can optionally toggle **Confirm email** off in **Authentication** -> **Providers** -> **Email**.

---

## 5. Setting up an Administrator Account

To promote an account to ASDMA EOC Administrator:
1. Register a user via the NER FLOODS registration page (e.g. `admin@nerfloods.org`).
2. Open Supabase Dashboard -> **SQL Editor** and run:
   ```sql
   UPDATE public.profiles
   SET role = 'admin', approval_status = 'approved'
   WHERE email = 'admin@nerfloods.org';
   ```
3. The user now has full administrative access to the Admin Portal.
