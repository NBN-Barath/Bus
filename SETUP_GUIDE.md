# 🚀 BusGo Auth Setup Guide - Step by Step

## Phase 1: Supabase Database Setup

### Step 1.1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up or log in
3. Click **"New Project"**
4. Fill in project details:
   - **Name:** `busgo-auth`
   - **Database Password:** Choose a strong password
   - **Region:** Select closest to your users
5. Click **"Create new project"**
6. Wait 2-3 minutes for setup to complete

### Step 1.2: Apply Database Schema

1. In your Supabase dashboard, go to **SQL Editor**
2. Click **"New Query"**
3. Copy the entire contents of `sql/role-based-auth-schema.sql`
4. Paste into the query editor
5. Click **"Run"**

**Expected Result:**
- ✅ No errors in output
- ✅ Success message
- ✅ Tables appear in sidebar: `profiles`, `agencies`, `buses`, `bookings`, etc.

### Step 1.3: Verify Tables Created

In Supabase Dashboard → **Table Editor**, verify these tables exist:
- ✅ `profiles` (with RLS enabled)
- ✅ `agencies` (with RLS enabled)
- ✅ `buses` (with agency_id column)
- ✅ `bookings` (with agency_id and user_id columns)
- ✅ `routes` (with agency_id column)

### Step 1.4: Enable Authentication

1. Go to **Authentication** → **Providers**
2. Click **"Email"** provider
3. Enable it
4. **Optional:** Configure email templates
5. **For testing:** Enable "Auto confirm" (skip email verification)

### Step 1.5: Get API Credentials

1. Go to **Settings** → **API**
2. Copy these values:
   - **Project URL:** `https://your-project.supabase.co`
   - **Anon public key:** `eyJhbGc...`

---

## Phase 2: Frontend Environment Setup

### Step 2.1: Create Environment File

Create `.env.local` in your project root:

```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_KEY=your_anon_key_here
```

**Replace with your actual values from Step 1.5**

### Step 2.2: Verify Environment

```bash
npm run dev
```

Open browser console - should see **no errors** about missing environment variables.

---

## Phase 3: Create Admin User

### Step 3.1: Manual Admin Creation

In Supabase **SQL Editor**, run:

```sql
-- Create admin user in auth.users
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
```

### Step 3.2: Set Admin Password

**Option A: Via Supabase Dashboard**
1. Go to **Authentication** → **Users**
2. Find `admin@busgo.com`
3. Click **"Set password"**
4. Set password: `admin123`

**Option B: Via SQL (less secure)**
```sql
-- Update password hash (bcrypt)
UPDATE auth.users
SET encrypted_password = '$2a$10$example.hash.here'
WHERE email = 'admin@busgo.com';
```

---

## Phase 4: Test Authentication Flows

### Test 4.1: Passenger Registration

1. Open `http://localhost:5173/register`
2. Fill form:
   - **Name:** `Test Passenger`
   - **Email:** `passenger@test.com`
   - **Phone:** `+91-9876543210`
   - **Password:** `password123`
   - **Role:** Select **"Passenger"**
3. Click **"Create Account"**

**Expected:**
- ✅ Success message
- ✅ Auto-redirect to `/home` (Passenger Dashboard)
- ✅ Can see booking history (empty initially)

### Test 4.2: Agency Registration

1. Go back to `/register`
2. Fill form:
   - **Name:** `ABC Travels`
   - **Email:** `agency@test.com`
   - **Phone:** `+91-8765432109`
   - **Password:** `password123`
   - **Role:** Select **"Travel Agency"**
3. Click **"Create Account"**

**Expected:**
- ✅ Success message
- ✅ Auto-redirect to `/agency-dashboard`
- ✅ See **"Pending Approval"** status
- ✅ "Add Bus" button is **disabled**

### Test 4.3: Admin Login

1. Go to `/login`
2. Enter:
   - **Email:** `admin@busgo.com`
   - **Password:** `admin123`
3. Click **"Login"**

**Expected:**
- ✅ Auto-redirect to `/admin-dashboard`
- ✅ See admin statistics
- ✅ See pending agencies list

### Test 4.4: Agency Approval Workflow

1. With admin logged in, go to `/admin-dashboard`
2. Click **"Pending Agencies"** tab
3. Find the agency you created (`ABC Travels`)
4. Click **"Approve"**

**Expected:**
- ✅ Agency status changes to "Approved"
- ✅ Success message

### Test 4.5: Agency Dashboard Update

1. Open new browser tab
2. Login as agency: `agency@test.com` / `password123`
3. Go to `/agency-dashboard`

**Expected:**
- ✅ Status now shows **"Approved"**
- ✅ "Add Bus" button is now **enabled**
- ✅ Can access bus management features

---

## Phase 5: Test Protected Routes

### Test 5.1: Unauthenticated Access

1. Logout from all accounts
2. Try accessing:
   - `/passenger-dashboard` → Should redirect to `/login`
   - `/agency-dashboard` → Should redirect to `/login`
   - `/admin-dashboard` → Should redirect to `/login`

### Test 5.2: Wrong Role Access

1. Login as passenger
2. Try accessing `/admin-dashboard`

**Expected:**
- ✅ Redirect to `/unauthorized` (403 error page)

### Test 5.3: Authenticated User Access

1. Login as passenger
2. Try accessing `/passenger-dashboard`

**Expected:**
- ✅ Access granted
- ✅ Dashboard loads successfully

---

## Phase 6: Verify RLS Policies

### Test 6.1: Passenger Data Isolation

1. Login as passenger
2. In browser console:

```javascript
// Should work - get own profile
const { data: profile } = await supabase
  .from('profiles')
  .select('*')
  .single();
console.log('My profile:', profile);

// Should return empty - can't see other users
const { data: otherUsers } = await supabase
  .from('profiles')
  .select('*');
console.log('Other users:', otherUsers); // Should be []
```

### Test 6.2: Agency Data Isolation

1. Login as approved agency
2. In browser console:

```javascript
// Should work - get own agency
const { data: myAgency } = await supabase
  .from('agencies')
  .select('*')
  .single();
console.log('My agency:', myAgency);

// Should return empty - can't see other agencies
const { data: otherAgencies } = await supabase
  .from('agencies')
  .select('*');
console.log('Other agencies:', otherAgencies); // Should be []
```

### Test 6.3: Admin Full Access

1. Login as admin
2. In browser console:

```javascript
// Should work - see all profiles
const { data: allProfiles } = await supabase
  .from('profiles')
  .select('*');
console.log('All profiles:', allProfiles.length);

// Should work - see all agencies
const { data: allAgencies } = await supabase
  .from('agencies')
  .select('*');
console.log('All agencies:', allAgencies.length);
```

---

## Phase 7: Production Deployment

### Step 7.1: Build Verification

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

### Step 7.2: Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Add environment variables
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_KEY

# Deploy to production
vercel --prod
```

### Step 7.3: Post-Deployment Testing

1. Visit production URL
2. Repeat all tests from Phase 4
3. Verify no console errors
4. Test on mobile devices

---

## Troubleshooting

### Issue: "relation 'profiles' does not exist"

**Solution:**
- SQL schema wasn't applied correctly
- Go back to Phase 1.2 and re-run the schema

### Issue: "Missing environment variables"

**Solution:**
- Check `.env.local` exists
- Verify variable names match exactly
- Restart dev server: `npm run dev`

### Issue: "Auth failed"

**Solution:**
- Check Supabase URL and key are correct
- Verify auth provider is enabled
- Check Supabase logs for errors

### Issue: "RLS policy violation"

**Solution:**
- Check user is logged in
- Verify role is set correctly in profiles table
- Check Supabase logs for specific policy violations

### Issue: "Build fails"

**Solution:**
- Clear cache: `rm -rf node_modules dist`
- Reinstall: `npm install`
- Check TypeScript errors: `npm run build`

---

## Success Checklist

- [ ] Supabase project created
- [ ] SQL schema applied successfully
- [ ] Auth enabled
- [ ] Environment variables set
- [ ] Admin user created
- [ ] Passenger registration works
- [ ] Agency registration works
- [ ] Admin approval works
- [ ] Protected routes work
- [ ] RLS policies enforced
- [ ] Production deployment successful

---

## Next Steps

Once all tests pass:

1. **Add sample data** - Create test buses, routes, bookings
2. **Configure email** - Set up SMTP for notifications
3. **Add monitoring** - Error tracking and analytics
4. **Security audit** - Review auth flows
5. **Performance optimization** - Bundle size, loading times

---

**🎉 Congratulations! Your BusGo auth system is now live!**

Need help with any step? Check the troubleshooting section or ask for specific guidance.
