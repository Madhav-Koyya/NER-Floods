# NER FLOODS — Flood and Landslide Early Warning & Emergency Response Platform

NER FLOODS is a real-time disaster management and emergency response network designed specifically for the North Eastern Region of India (Assam, Arunachal Pradesh, Meghalaya, and surrounding flood-prone zones). It connects citizens, SDRF/NDRF rescue units, and ASDMA emergency operations controllers with live hydrological sensor monitoring, landslide tracking, evacuation shelter mapping, and SOS distress beacon dispatch.

- **Live Application**: [https://madhav-koyya.github.io/NER-Floods/](https://madhav-koyya.github.io/NER-Floods/)
- **Repository**: [https://github.com/Madhav-Koyya/NER-Floods](https://github.com/Madhav-Koyya/NER-Floods)

---

## Key Capabilities & Features Preserved

1. **Interactive Live Flood & Hazard Map**:
   - Leaflet interactive geospatial map showing Brahmaputra, Barak, Subansiri, and Kopili river flood zones.
   - Real-time rainfall radar, landslide hazard zones, and automated **2 km proximity warning system**.
2. **Critical Emergency Guest Access**:
   - Immediate public access to live flood maps, weather radar, evacuation shelters, emergency helplines, and SOS distress broadcasting without requiring an account.
3. **Full Supabase Authentication System**:
   - Secure email and password registration with form validation.
   - Password strength analysis and show/hide visibility toggling.
   - "Remember me" option and "Continue as Guest" flow.
   - Forgot password recovery via Supabase email tokens and new password update interface.
   - User profile management linked to `auth.users` with Row-Level Security (RLS).
   - Role-based access control (`citizen`, `responder`, `admin`).
   - Secure state management and session persistence across browser refreshes.
4. **Offline Emergency Incident Reporting**:
   - Local storage queue for flood and landslide reports during network outages with auto-sync upon connectivity restoration.

---

## Authentication & Supabase Configuration

NER FLOODS utilizes the official Supabase JavaScript client (`@supabase/supabase-js`).

### 1. Environment Variables

Create a `.env` file in the project root (never committed to Git):

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

> **Security Note:** Only use the public `anon` key in the frontend. Never expose the `service_role` key in frontend code or repository commits. `.gitignore` is pre-configured to exclude all `.env` files.

### 2. Database Migration (SQL Setup)

Execute the SQL script located in [`supabase/schema.sql`](./supabase/schema.sql) in your Supabase SQL Editor:
- Creates the `public.profiles` table with a foreign key to `auth.users(id)` and cascading deletes.
- Enables **Row Level Security (RLS)** ensuring users can only read and update their own profiles.
- Creates an automatic trigger (`on_auth_user_created`) to provision user profiles upon registration.
- Prevents unauthorized client-side role escalation to `admin`.

For comprehensive instructions, see [`supabase/README.md`](./supabase/README.md).

---

## Local Development & Testing

### Installation

```bash
# Clone the repository
git clone https://github.com/Madhav-Koyya/NER-Floods.git
cd NER-Floods

# Install dependencies
npm install

# Start Vite development server
npm run dev
```

### Running Test Suite

```bash
# Run automated authentication and validation test suite
npm test

# Run Oxlint linter
npm run lint

# Build for production
npm run build
```

---

## GitHub Pages Deployment

The application is configured to build with `base: '/NER-Floods/'` in `vite.config.js` and deploys via GitHub Actions (`.github/workflows/deploy.yml`).

### Configuring Supabase in GitHub Pages

To connect Supabase in production on GitHub Pages:
1. In your GitHub repository, go to **Settings** -> **Secrets and variables** -> **Actions**.
2. Under **Repository secrets** (or **Repository variables**), add:
   - `VITE_SUPABASE_URL`: Your Supabase Project URL (`https://xxxxxxxxxxxx.supabase.co`)
   - `VITE_SUPABASE_ANON_KEY`: Your Supabase Public Anon Key
3. In your `.github/workflows/deploy.yml`, supply these under the build step:
   ```yaml
   - name: Build project
     env:
       VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
       VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
     run: npm run build
   ```
4. Push to `main` branch to trigger automatic deployment.
