# Quick Start Guide - Using the Auth System

## 5-Minute Setup

### 1. Add Environment Variables

Create `.env.local`:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_KEY=your_anon_key
```

### 2. Run the App

```bash
npm install
npm run dev
```

Navigate to `http://localhost:5173/register`

---

## Using Auth in Components

### Access Current User

```typescript
import { useAuth } from '@/context/AuthContext';

export function MyComponent() {
  const { user, role, profile, agency } = useAuth();

  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <div>
      <h1>Welcome, {profile?.name}</h1>
      <p>You are a: {role}</p>
    </div>
  );
}
```

### Show Content by Role

```typescript
const { role } = useAuth();

return (
  <>
    {role === 'passenger' && <PassengerOnlyFeature />}
    {role === 'agency' && <AgencyOnlyFeature />}
    {role === 'admin' && <AdminOnlyFeature />}
  </>
);
```

### Logout User

```typescript
const { logout } = useAuth();

return (
  <button onClick={() => logout().then(() => navigate('/login'))}>
    Logout
  </button>
);
```

---

## Protecting Routes

### Passenger-Only Route

```typescript
<ProtectedRoute requiredRoles={['passenger']}>
  <SeatsPage />
</ProtectedRoute>
```

### Admin-Only Route

```typescript
<ProtectedRoute requiredRoles={['admin']}>
  <AdminDashboard />
</ProtectedRoute>
```

### Multi-Role Route

```typescript
<ProtectedRoute requiredRoles={['passenger', 'admin']}>
  <BookingHistory />
</ProtectedRoute>
```

---

## Database Queries by Role

### Get Current User's Bookings (Passenger)

```typescript
const { user } = useAuth();

const fetchMyBookings = async () => {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, agencies(agency_name), routes(source, destination)')
    .eq('user_id', user.id);
  
  return data;
};
```

### Get Agency's Buses (Agency)

```typescript
const { profile } = useAuth();

const fetchMyBuses = async () => {
  const { data, error } = await supabase
    .from('buses')
    .select('*')
    .eq('agency_id', profile.id);
  
  return data;
};
```

### Get All Users (Admin Only)

```typescript
const { role } = useAuth();

const fetchAllUsers = async () => {
  if (role !== 'admin') return [];
  
  const { data } = await supabase
    .from('profiles')
    .select('*');
  
  return data;
};
```

---

## Common Operations

### Register User

```typescript
import { useAuth } from '@/context/AuthContext';

const { register } = useAuth();

await register(
  'user@example.com',
  'password123',
  'John Doe',
  '+91-9876543210',
  'passenger' // or 'agency'
);
```

### Login User

```typescript
const { login } = useAuth();

const result = await login('user@example.com', 'password123');
// result.profile.role tells you where to redirect
```

### Update Profile

```typescript
const { updateProfile } = useAuth();

await updateProfile({
  name: 'New Name',
  phone: '+91-1234567890'
});
```

---

## Status Checking

### Check if User is Admin

```typescript
const { role } = useAuth();

const isAdmin = role === 'admin';
```

### Check if Agency is Approved

```typescript
const { agency } = useAuth();

const isApproved = agency?.status === 'approved';

return (
  <>
    {!isApproved && <PendingApprovalBanner />}
    {isApproved && <ManageBusesPanel />}
  </>
);
```

### Check Authentication Status

```typescript
const { isLoading, isAuthenticated } = useAuth();

if (isLoading) return <LoadingScreen />;
if (!isAuthenticated) return <Navigate to="/login" />;

return <Dashboard />;
```

---

## Service Methods

All methods from `authService.ts`:

```typescript
import authService from '@/services/authService';

// Auth
await authService.registerUser(email, password, name, phone, role);
await authService.loginUser(email, password);
await authService.logoutUser();
const user = await authService.getCurrentUser();

// Profiles
const profile = await authService.getUserProfile(userId);
await authService.updateProfile(userId, updates);

// Agencies
const agency = await authService.getAgencyByUserId(userId);
const pending = await authService.getPendingAgencies();
const approved = await authService.getApprovedAgencies();
await authService.approveAgency(agencyId, adminId);
await authService.rejectAgency(agencyId, reason, adminId);

// Role Checks
const admin = await authService.isAdmin(userId);
const agency = await authService.isAgency(userId);
const passenger = await authService.isPassenger(userId);

// Subscriptions
authService.onAuthStateChange((user) => {
  console.log('Auth state changed:', user);
});
```

---

## Error Handling

### Try-Catch Pattern

```typescript
const { login } = useAuth();

try {
  await login(email, password);
  navigate('/home');
} catch (error) {
  console.error('Login failed:', error.message);
  setError('Invalid email or password');
}
```

### Supabase Error Codes

```typescript
const { data, error } = await supabase.from('bookings').select('*');

if (error?.code === 'PGRST116') {
  console.log('RLS policy violation');
}
if (error?.code === 'PGRST301') {
  console.log('Relation not found');
}
```

---

## Testing

### Test Passenger Flow

```bash
# Open http://localhost:5173/register
1. Register: name=Test, email=pass@test.com, role=Passenger
2. Verify redirects to /home
3. Check localStorage has auth token
4. Go to /login and verify login works
```

### Test Agency Flow

```bash
1. Register: email=agency@test.com, role=Travel Agency
2. Verify redirects to /agency-dashboard with "Pending Approval"
3. Login as admin
4. Go to /admin-dashboard → Approve agency
5. Refresh agency dashboard → Status now "Approved"
```

### Test Protected Routes

```bash
1. Access /seating without login → redirects to /login
2. Login as passenger → access works
3. Try accessing /admin-dashboard as passenger → shows /unauthorized
4. Logout → all protected routes redirect to /login
```

---

## Environment Variables Reference

| Variable | Value | Example |
|----------|-------|---------|
| `VITE_SUPABASE_URL` | Supabase project URL | https://abcdef.supabase.co |
| `VITE_SUPABASE_KEY` | Anon public key | eyJhbGc... |

**Get these from:**
1. Supabase Dashboard
2. Settings → API
3. Project URL (URL)
4. Anonymous key (KEY)

---

## File Structure Quick Reference

```
src/
├── context/
│   └── AuthContext.tsx          # import { useAuth } from here
├── services/
│   └── authService.ts           # Direct service calls
├── components/
│   ├── ProtectedRoute.tsx       # Wrap routes with this
│   └── ...
├── pages/
│   ├── LoginPage.tsx            # /login
│   ├── RegisterPage.tsx         # /register
│   ├── PassengerDashboard.tsx   # /passenger-dashboard
│   ├── AgencyDashboard.tsx      # /agency-dashboard
│   └── AdminDashboard.tsx       # /admin-dashboard
├── lib/
│   └── supabase-client.ts       # Supabase instance
└── App.tsx                       # Routes config
```

---

## Debugging Tips

### Check Auth State in Console

```javascript
// In browser console
const auth = await supabase.auth.getSession();
console.log(auth);
```

### View Supabase Logs

```
Supabase Dashboard → Logs → filter by endpoint/error
```

### Test RLS Policy

```javascript
// This should work (current user)
supabase.from('bookings').select('*').eq('user_id', user.id);

// This should fail (another user)
supabase.from('bookings').select('*').eq('user_id', 'other_id');
```

### Clear Local Storage

```javascript
localStorage.clear();
location.reload();
```

---

## Performance Tips

1. **Memoize Auth Context Usage**
   ```typescript
   const user = useMemo(() => ({ user, profile }), [user, profile]);
   ```

2. **Lazy Load Dashboards**
   ```typescript
   const PassengerDashboard = React.lazy(() => import('@/pages/PassengerDashboard'));
   ```

3. **Optimize Queries**
   ```typescript
   // Instead of selecting all columns:
   .select('*')
   
   // Select only needed:
   .select('id,name,email,status')
   ```

---

## FAQ

### Q: Where's my auth data stored?
A: Supabase handles auth in `auth.users` table. Profile data is in `profiles` table (linked by UUID).

### Q: Can I change a user's role?
A: Yes, update the `profiles.role` column. RLS will prevent cross-role data access.

### Q: How long are auth sessions?
A: Supabase sessions are 1 hour by default. Refresh tokens extend to 7 days.

### Q: What happens after agency rejection?
A: Status becomes 'rejected', rejection_reason is stored, agency can't add buses.

### Q: Can one email have multiple roles?
A: Not recommended. Current design: one profile per auth user per role.

---

## Next Steps

1. ✅ This file: Understand the auth system
2. Read [ROLE_BASED_AUTH_DOCUMENTATION.md](./ROLE_BASED_AUTH_DOCUMENTATION.md) - Deep dive
3. Read [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) - Production setup
4. Run the app locally: `npm run dev`
5. Test all three user types
6. Deploy to Supabase and production

---

**Happy Coding! 🚀**
