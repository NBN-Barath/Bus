# Deployment Guide - Role-Based Authentication

## Step 1: Prepare Supabase Database

### 1.1 Execute SQL Schema

Go to **Supabase Dashboard** → **SQL Editor** → **New Query**

Copy and paste the contents of `sql/role-based-auth-schema.sql` and execute:

```sql
-- The schema creates:
-- 1. user_role ENUM type
-- 2. profiles table (linked to auth.users)
-- 3. agencies table (with approval workflow)
-- 4. Updated buses, bookings, routes tables
-- 5. RLS policies for all tables
```

**Verify:**
- No errors in SQL output
- Tables appear in "Tables" sidebar
- `profiles`, `agencies` tables visible

### 1.2 Enable RLS (if not auto-enabled)

For each table in Supabase:
1. Go to **RLS** button in table header
2. Click **Enable RLS**
3. Verify policies are listed

---

## Step 2: Environment Configuration

### 2.1 Create `.env.local` (Development)

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_KEY=your_anon_key_here
```

**Get values from:**
1. Supabase Dashboard → Settings → API
2. Look for `Project URL` and `Anonymous Key`

### 2.2 Verify Connection

```bash
npm run dev
```

Open browser console and confirm no errors about missing env variables.

---

## Step 3: Create Initial Admin User

### 3.1 Database Setup

In Supabase SQL Editor:

```sql
-- Create first admin user (replace with your email)
INSERT INTO auth.users (
  id,
  email,
  email_confirmed_at,
  raw_app_meta_data,
  aud,
  role
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'admin@busgo.com',
  NOW(),
  '{"provider":"email","providers":["email"]}',
  'authenticated',
  'authenticated'
);

-- Create corresponding profile
INSERT INTO profiles (
  id,
  name,
  email,
  phone,
  role,
  is_active
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'System Admin',
  'admin@busgo.com',
  '+91-9000000000',
  'admin',
  true
);

-- Set password (use Supabase CLI or direct auth)
```

### 3.2 Alternative: Create via Frontend

1. Deploy app
2. Register with email: `admin@busgo.com`
3. Select role: `Passenger`
4. Log into Supabase SQL Editor:

```sql
-- Update to admin role
UPDATE profiles 
SET role = 'admin' 
WHERE email = 'admin@busgo.com';
```

---

## Step 4: Test Authentication Flow

### 4.1 Fresh Install Test

```bash
npm install
npm run build
```

Verify: **0 errors, 0 warnings**

### 4.2 Development Mode

```bash
npm run dev
```

Expected output:
```
VITE v8.0.0 dev server running at:
  > Local:     http://localhost:5173/
```

### 4.3 Browser Testing

**Test 1: Register Passenger**
1. Open `http://localhost:5173/register`
2. Fill form:
   - Name: `Test Passenger`
   - Email: `passenger@test.com`
   - Phone: `+91-9876543210`
   - Password: `password123`
   - Role: **Passenger**
3. Click "Create Account"
4. **Expected:** Redirects to `/home` (Passenger Dashboard)

**Test 2: Register Agency**
1. Go back to `/register`
2. Fill form:
   - Name: `Travel Agency Name`
   - Email: `agency@travels.com`
   - Phone: `+91-8765432109`
   - Role: **Travel Agency**
3. Click "Create Account"
4. **Expected:** Redirects to `/agency-dashboard` with "Pending Approval" status

**Test 3: Admin Approval**
1. Open another browser tab
2. Go to `/login` and login as:
   - Email: `admin@busgo.com`
   - Password: (the one you set)
3. **Expected:** Redirects to `/admin-dashboard`
4. Go to **"Pending Agencies"** tab
5. Find the agency you created
6. Click **"Approve"**
7. **Expected:** Status changes to "Approved"

**Test 4: Agency Dashboard Update**
1. Go back to agency browser tab
2. Refresh `/agency-dashboard`
3. **Expected:** Status now shows "Approved"
4. **"Add Bus"** button is now enabled

---

## Step 5: Production Deployment

### 5.1 Build Verification

```bash
npm run build
```

**Expected output:**
```
✓ 3,595 modules transformed.
dist/index.html              1.00 kB │ gzip: 0.47 kB
dist/assets/index-*.css     72.34 kB │ gzip: 12.79 kB
dist/assets/index-*.js    1,278.74 kB │ gzip: 357.70 kB
✓ built in 5.91s
```

### 5.2 Deploy to Vercel (Recommended)

```bash
npm install -g vercel
vercel login
vercel
```

**During setup:**
- **Project name:** bus-booking-app
- **Root directory:** ./
- **Build command:** npm run build
- **Output directory:** dist

**Add Environment Variables:**
1. Go to Vercel Dashboard → Settings → Environment Variables
2. Add:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_KEY=your_anon_key_here
   ```
3. Redeploy

### 5.3 Deploy to Netlify (Alternative)

```bash
npm install -g netlify-cli
netlify login
netlify deploy
```

**Configuration:**
- Build command: `npm run build`
- Publish directory: `dist`

**Add Environment Variables:**
1. Site settings → Environment
2. Add same VITE_* variables

### 5.4 Deploy to AWS (Alternative)

```bash
# Install AWS CLI
aws configure

# Deploy to S3 + CloudFront
aws s3 sync dist/ s3://your-bucket/
```

---

## Step 6: Production Testing

### 6.1 Login URLs

- **Development:** http://localhost:5173/login
- **Production:** https://your-domain.com/login

### 6.2 Test All Roles

| Role | Email | Dashboard | Expected |
|------|-------|-----------|----------|
| Passenger | pass@test.com | /passenger-dashboard | Bookings view |
| Agency | agency@test.com | /agency-dashboard | Approval status |
| Admin | admin@test.com | /admin-dashboard | Stats + approvals |

### 6.3 Verify RLS

**Test unauthorized access:**

1. In browser console:
```javascript
// Try to access another user's bookings
const { data } = await supabase
  .from('bookings')
  .select('*')
  .eq('user_id', 'other_user_id');
// Should return: [] (empty)
```

2. Check Supabase logs:
   - Dashboard → Logs
   - Filter for RLS violations
   - **Expected:** None (or minimal test logs)

---

## Step 7: Post-Deployment Configuration

### 7.1 Email Notifications (Optional)

Enable email verification in Supabase:
1. **Settings** → **Auth**
2. Disable "Confirm email" (for MVP) or configure SMTP

### 7.2 CORS Configuration (If Needed)

Supabase auto-configures CORS for most cases. If issues:

1. **Settings** → **API** → **CORS settings**
2. Add your domain:
   ```
   https://your-domain.com
   ```

### 7.3 Database Backup

Supabase auto-backups daily. For manual backup:

```bash
# Export from Supabase
pg_dump postgres://user:password@host/database > backup.sql
```

---

## Step 8: Monitoring & Logs

### 8.1 Supabase Logs

1. **Dashboard** → **Logs**
2. Filter by:
   - **RLS policy violations** → Should be minimal
   - **Auth failures** → Should track failed logins
   - **API calls** → Monitor usage

### 8.2 Application Logs

Enable browser console logging:

```typescript
// In AuthContext.tsx or services
console.log('[Auth]', 'User login:', email);
console.error('[Auth Error]', error);
```

### 8.3 Error Tracking (Optional)

Add Sentry for production:

```bash
npm install @sentry/react
```

```typescript
// main.tsx
import * as Sentry from "@sentry/react";
Sentry.init({
  dsn: "your-sentry-dsn",
  environment: "production",
  tracesSampleRate: 0.1,
});
```

---

## Troubleshooting

### Issue: "Missing environment variables"

**Solution:**
```bash
# Check .env.local
cat .env.local

# Should show:
# VITE_SUPABASE_URL=...
# VITE_SUPABASE_KEY=...
```

### Issue: "RLS policy violation"

**Solution:**
1. Check Supabase logs for specific table
2. Verify RLS policies in schema
3. Ensure user role is correctly set in profiles table

### Issue: "Agency registration fails"

**Solution:**
```sql
-- Check agencies table exists
SELECT * FROM information_schema.tables 
WHERE table_name = 'agencies';

-- Check agency insertion
SELECT * FROM agencies LIMIT 1;
```

### Issue: "Build fails with TypeScript errors"

**Solution:**
```bash
# Clear build cache
rm -rf dist node_modules
npm install
npm run build
```

### Issue: "Cannot login - incorrect credentials"

**Solution:**
```sql
-- Check user exists in auth.users
SELECT id, email FROM auth.users WHERE email = 'test@example.com';

-- Check profile exists
SELECT * FROM profiles WHERE email = 'test@example.com';
```

---

## Performance Optimization

### Database Queries

Add indexes for frequent operations:

```sql
-- Already in schema, but verify:
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_agencies_status ON agencies(status);
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
```

### Frontend Bundle

```bash
npm run build -- --analyze
```

Monitor bundle size:
- **Current:** 1,278.74 kB (357.70 kB gzipped)
- **Target:** < 400 kB gzipped

---

## Rollback Plan

### If Issues Post-Deployment

**Option 1: Revert to Previous Build**
```bash
# On Vercel: click "Deployments" → select previous → "Redeploy"
# On Netlify: Site → Deploys → click previous → "Publish"
```

**Option 2: Database Rollback**
```sql
-- Restore from Supabase backup
-- Supabase handles this automatically
```

---

## Maintenance Schedule

| Task | Frequency | Owner |
|------|-----------|-------|
| Check Supabase logs | Daily | DevOps |
| Monitor build size | Weekly | Dev Lead |
| Database backup review | Weekly | DevOps |
| Performance metrics | Weekly | Dev Lead |
| Security audit | Monthly | Admin |
| Schema updates | As needed | Tech Lead |

---

## Support Contacts

- **Supabase Issues:** support@supabase.io
- **Deployment Issues:** Check platform-specific docs
- **Application Issues:** Review code repository

---

**Deployment Status:** ✅ Ready for Production  
**Last Updated:** March 2026  
**Version:** 1.0.0
