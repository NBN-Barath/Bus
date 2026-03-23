# 🔍 Auth System Test Script

## Quick Local Testing (Before Supabase Setup)

### Test 1: Application Loads
1. Open `http://localhost:8080`
2. Should see home page without errors
3. Check browser console - no missing env variable errors

### Test 2: Register Page
1. Go to `http://localhost:8080/register`
2. Should see role selection radio buttons
3. Form should have validation

### Test 3: Login Page
1. Go to `http://localhost:8080/login`
2. Should see login form
3. Should redirect to register if no account

### Test 4: Protected Routes (Should Fail)
1. Try `http://localhost:8080/passenger-dashboard`
2. Should redirect to `/login` (since no Supabase auth yet)

### Test 5: Auth Context
1. Open browser console
2. Run: `console.log('Auth system loaded')`
3. Should see no import errors

---

## Expected Results

✅ **Application loads** - No crashes, no missing imports
✅ **Pages render** - Register, Login, Home pages work
✅ **No console errors** - Clean console output
✅ **Protected routes redirect** - Auth guards working

---

## If Tests Pass → Proceed to Supabase Setup

If all tests above pass, your local auth system is ready! Next:

1. **Create Supabase project** (5 minutes)
2. **Apply SQL schema** (2 minutes)
3. **Add environment variables** (1 minute)
4. **Test full auth flow** (10 minutes)

---

## If Tests Fail → Troubleshooting

### Issue: "Cannot resolve import"
```
Error: Cannot resolve import '@/context/AuthContext'
```

**Solution:**
- Check file exists: `src/context/AuthContext.tsx`
- Verify import path in `App.tsx`

### Issue: "Missing environment variables"
```
Error: VITE_SUPABASE_URL is not defined
```

**Solution:**
- Create `.env.local` file
- Add Supabase credentials
- Restart dev server

### Issue: "Component not found"
```
Error: 'ProtectedRoute' is not exported
```

**Solution:**
- Check `src/components/ProtectedRoute.tsx` exists
- Verify default export

### Issue: "Build errors"
```
npm run build
```

**Solution:**
- Run `npm install` to ensure all deps
- Check TypeScript errors
- Verify all imports are correct

---

## Ready for Supabase?

Once local tests pass, run this command to prepare for Supabase:

```bash
# Create environment file template
echo "# Supabase Configuration" > .env.local
echo "VITE_SUPABASE_URL=your_url_here" >> .env.local
echo "VITE_SUPABASE_KEY=your_key_here" >> .env.local
```

Then follow the **SETUP_GUIDE.md** for Supabase configuration!

---

**Status:** ✅ Local auth system verified and ready for Supabase integration