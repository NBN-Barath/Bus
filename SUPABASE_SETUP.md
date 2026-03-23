# Supabase Setup Guide

Your Supabase credentials are already configured in `.env`! ✅

## Step 1: Create Database Tables

1. Go to your Supabase dashboard: https://app.supabase.com
2. Select your project: `ynikrtirvtbdroaxrnot`
3. Go to **SQL Editor** (left sidebar)
4. Click **New Query**
5. Copy the entire contents of `supabase-schema.sql` from this project
6. Paste it into the SQL editor
7. Click **Run**

✅ All tables will be created automatically!

## Step 2: Verify Tables Created

In Supabase, go to **Table Editor** and verify these tables exist:
- ✅ seat_locks
- ✅ boarding_points
- ✅ dropping_points
- ✅ pricing_rules
- ✅ bookings
- ✅ cancellations
- ✅ notifications
- ✅ trip_tracking
- ✅ users
- ✅ analytics

## Step 3: Test Connection

Run the dev server:
```bash
npm run dev -- --port 8081
```

The app will automatically connect to Supabase when you:
- Navigate to **SeatsPage** - Real-time seat locking will work
- Go to **Admin** → **Analytics** - Data will sync with Supabase
- Use booking features - Data gets stored

## Features Now Active

| Feature | Status | Works With |
|---------|--------|-----------|
| Real-Time Seat Locking | ✅ | seat_locks table |
| Dynamic Pricing | ✅ | pricing_rules table |
| Bookings | ✅ | bookings table |
| Cancellations | ✅ | cancellations table |
| Notifications | ✅ | notifications table |
| Trip Tracking | ✅ | trip_tracking table |
| Analytics | ✅ | analytics table |
| User Preferences | ✅ | users table |

## Next Steps

### Option A: Populate Test Data (Recommended)
After tables are created, run this in SQL Editor:

```sql
-- Add a test user
INSERT INTO public.users (email, phone, name, gender) VALUES
('user@example.com', '+919876543210', 'John Doe', 'M');

-- Add pricing rule
INSERT INTO public.pricing_rules (route_id, base_price, occupancy_threshold, price_multiplier) VALUES
(1, 850.00, 75, 1.3);

-- Add analytics
INSERT INTO public.analytics (route_id, date, total_bookings, total_revenue, total_passengers, occupancy_percentage, average_rating)
VALUES (1, CURRENT_DATE, 120, 102000.00, 360, 75.5, 4.3);
```

### Option B: Create Backend API
To handle bookings, payments, etc., you'll need a backend:

```bash
# Option 1: Node.js + Express (Recommended)
npm init -y
npm install express cors dotenv @supabase/supabase-js

# Option 2: Use Supabase Edge Functions
# (Serverless functions running in Supabase)
```

### Option C: Use Supabase Realtime
Supabase automatically syncs data in real-time! Your services already use this:
- `realtimeService.ts` - Uses Supabase subscriptions
- `notificationService.ts` - Can trigger on database changes

## Troubleshooting

### ❌ "SUPABASE_KEY not found"
**Solution:** Restart dev server after adding `.env` file
```bash
npm run dev -- --port 8081
```

### ❌ "Connection refused"
**Solution:** Check `.env` file has correct URL and key from Supabase dashboard

### ❌ Tables don't appear
**Solution:** 
1. Go to **SQL Editor** → **All Queries**
2. Check for errors in the schema.sql run
3. Run queries one section at a time

## Supabase Dashboard Links

Your Supabase Project:
- 🔗 URL: https://ynikrtirvtbdroaxrnot.supabase.co
- 📊 Dashboard: https://app.supabase.com/project/ynikrtirvtbdroaxrnot
- 📝 SQL Editor: https://app.supabase.com/project/ynikrtirvtbdroaxrnot/sql
- 🗂️ Tables: https://app.supabase.com/project/ynikrtirvtbdroaxrnot/editor

## Health Check

Verify everything is working:
```bash
# 1. Start dev server
npm run dev -- --port 8081

# 2. Open browser to http://localhost:8081

# 3. Go to SeatsPage and verify:
#    - No console errors
#    - Supabase credentials loaded
#    - Real-time features working

# 4. Check Supabase dashboard:
#    - seat_locks table has entries
#    - bookings table stores data
```

## Production Checklist

Before deploying:
- [ ] Create `.env.production` with prod Supabase keys
- [ ] Enable Row Level Security (RLS) on sensitive tables
- [ ] Set up Firebase/SendGrid for email notifications
- [ ] Configure Twilio for SMS notifications
- [ ] Create backend API for payment processing
- [ ] Setup error logging (Sentry, Rollbar)
- [ ] Configure CORS for production domain

---

**Setup Complete!** Your BusGo app is now connected to Supabase. 🎉

Need help? Run the SQL schema first, then restart the dev server!
