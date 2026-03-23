-- ============================================
-- Role-Based Authentication Schema - BusGo
-- ============================================

-- 1. CREATE ROLE ENUM TYPE
CREATE TYPE public.user_role AS ENUM ('passenger', 'agency', 'admin');

-- 2. PROFILES TABLE (linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255) NOT NULL,
  role public.user_role NOT NULL DEFAULT 'passenger',
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_profiles_email ON public.profiles(email);

-- 3. AGENCIES TABLE
CREATE TABLE IF NOT EXISTS public.agencies (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  agency_name VARCHAR(255) NOT NULL,
  registration_number VARCHAR(100) UNIQUE,
  phone VARCHAR(20),
  email VARCHAR(255),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  pincode VARCHAR(10),
  total_buses INT DEFAULT 0,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
  approved_by UUID REFERENCES public.profiles(id),
  approval_date TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_agencies_user_id ON public.agencies(user_id);
CREATE INDEX idx_agencies_status ON public.agencies(status);

-- 4. UPDATE BUSES TABLE (add agency_id)
ALTER TABLE public.buses ADD COLUMN IF NOT EXISTS agency_id BIGINT REFERENCES public.agencies(id);
CREATE INDEX idx_buses_agency_id ON public.buses(agency_id);

-- 5. CREATE BUS AMENITIES TABLE
CREATE TABLE IF NOT EXISTS public.bus_amenities (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  bus_id BIGINT NOT NULL REFERENCES public.buses(id) ON DELETE CASCADE,
  amenity_name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_bus_amenities_bus_id ON public.bus_amenities(bus_id);

-- 6. CREATE ROUTES TABLE
CREATE TABLE IF NOT EXISTS public.routes (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  agency_id BIGINT NOT NULL REFERENCES public.agencies(id),
  source_city VARCHAR(100) NOT NULL,
  destination_city VARCHAR(100) NOT NULL,
  distance_km INT,
  base_fare DECIMAL(10, 2) NOT NULL,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_routes_agency_id ON public.routes(agency_id);
CREATE INDEX idx_routes_cities ON public.routes(source_city, destination_city);

-- 7. UPDATE BOOKINGS TABLE
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS agency_id BIGINT REFERENCES public.agencies(id);
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES public.profiles(id);
CREATE INDEX idx_bookings_agency_id ON public.bookings(agency_id) IF NOT EXISTS;
CREATE INDEX idx_bookings_profile_id ON public.bookings(user_id) IF NOT EXISTS;

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routes ENABLE ROW LEVEL SECURITY;

-- PROFILES POLICIES
-- Anyone can read their own profile
CREATE POLICY "Users can read their own profile"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY "Users can insert their own profile"
  ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Admin can read all profiles
CREATE POLICY "Admin can read all profiles"
  ON public.profiles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Users can update their own profile
CREATE POLICY "Users can update their own profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================

-- AGENCIES POLICIES
-- Agencies can read their own agency details
CREATE POLICY "Agencies can read their own agency"
  ON public.agencies
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can insert their own agency record
CREATE POLICY "Users can insert their own agency"
  ON public.agencies
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Passengers can see approved agencies
CREATE POLICY "Passengers can see approved agencies"
  ON public.agencies
  FOR SELECT
  USING (
    status = 'approved' 
    OR user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Admin can read all agencies
CREATE POLICY "Admin can read all agencies"
  ON public.agencies
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Agencies can update their own details (before approval)
CREATE POLICY "Agencies can update their own details"
  ON public.agencies
  FOR UPDATE
  USING (user_id = auth.uid() AND status = 'pending')
  WITH CHECK (user_id = auth.uid() AND status = 'pending');

-- Admin can update agency status
CREATE POLICY "Admin can approve/reject agencies"
  ON public.agencies
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================

-- BUSES POLICIES
-- Agencies can read buses for their agency
CREATE POLICY "Agencies can read their buses"
  ON public.buses
  FOR SELECT
  USING (
    agency_id IN (
      SELECT id FROM public.agencies WHERE user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Passengers can see all active buses
CREATE POLICY "Passengers can see all active buses"
  ON public.buses
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.buses b 
      INNER JOIN public.agencies a ON b.agency_id = a.id 
      WHERE a.status = 'approved'
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Agencies can insert buses for their agency
CREATE POLICY "Agencies can insert buses for their agency"
  ON public.buses
  FOR INSERT
  WITH CHECK (
    agency_id IN (
      SELECT id FROM public.agencies 
      WHERE user_id = auth.uid() AND status = 'approved'
    )
  );

-- Agencies can update their own buses
CREATE POLICY "Agencies can update their buses"
  ON public.buses
  FOR UPDATE
  USING (
    agency_id IN (
      SELECT id FROM public.agencies WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    agency_id IN (
      SELECT id FROM public.agencies WHERE user_id = auth.uid()
    )
  );

-- ============================================

-- BOOKINGS POLICIES
-- Passengers can read their own bookings
CREATE POLICY "Passengers can read their own bookings"
  ON public.bookings
  FOR SELECT
  USING (user_id = auth.uid());

-- Agencies can read bookings for their buses
CREATE POLICY "Agencies can read bookings for their buses"
  ON public.bookings
  FOR SELECT
  USING (
    agency_id IN (
      SELECT id FROM public.agencies WHERE user_id = auth.uid()
    )
  );

-- Admin can read all bookings
CREATE POLICY "Admin can read all bookings"
  ON public.bookings
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Passengers can create bookings
CREATE POLICY "Passengers can create bookings"
  ON public.bookings
  FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'passenger'
    )
  );

-- Passengers can cancel their own bookings
CREATE POLICY "Passengers can cancel their bookings"
  ON public.bookings
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================

-- ROUTES POLICIES
-- Agencies can read their routes
CREATE POLICY "Agencies can read their routes"
  ON public.routes
  FOR SELECT
  USING (
    agency_id IN (
      SELECT id FROM public.agencies WHERE user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Passengers can see routes for approved agencies
CREATE POLICY "Passengers can see routes for approved agencies"
  ON public.routes
  FOR SELECT
  USING (
    agency_id IN (
      SELECT id FROM public.agencies WHERE status = 'approved'
    )
  );

-- Agencies can insert routes
CREATE POLICY "Agencies can insert routes"
  ON public.routes
  FOR INSERT
  WITH CHECK (
    agency_id IN (
      SELECT id FROM public.agencies 
      WHERE user_id = auth.uid() AND status = 'approved'
    )
  );

-- Agencies can update their routes
CREATE POLICY "Agencies can update their routes"
  ON public.routes
  FOR UPDATE
  USING (
    agency_id IN (
      SELECT id FROM public.agencies WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    agency_id IN (
      SELECT id FROM public.agencies WHERE user_id = auth.uid()
    )
  );

-- ============================================
-- HELPFUL VIEWS
-- ============================================

-- View for passenger dashboard
CREATE OR REPLACE VIEW passenger_dashboard AS
SELECT 
  b.id,
  b.pnr,
  b.total_amount,
  b.booking_time,
  b.travel_time,
  b.status,
  a.agency_name,
  r.source_city,
  r.destination_city
FROM public.bookings b
INNER JOIN public.agencies a ON b.agency_id = a.id
INNER JOIN public.routes r ON a.id = r.agency_id
WHERE b.user_id = auth.uid();

-- View for agency dashboard
CREATE OR REPLACE VIEW agency_dashboard AS
SELECT 
  b.id,
  b.pnr,
  b.total_amount,
  b.booking_time,
  b.travel_time,
  b.status,
  p.name as passenger_name,
  p.phone as passenger_phone
FROM public.bookings b
INNER JOIN public.profiles p ON b.user_id = p.id
WHERE b.agency_id IN (
  SELECT id FROM public.agencies WHERE user_id = auth.uid()
);

-- ============================================
-- SAMPLE DATA FOR TESTING
-- ============================================

-- Note: These are insert statements that should be executed after creating users in auth.users
-- Uncomment and modify as needed

-- INSERT INTO public.profiles (id, name, phone, email, role) VALUES
-- ('user-id-1', 'John Passenger', '+91-9876543210', 'john@example.com', 'passenger'),
-- ('user-id-2', 'ABC Travels', '+91-9876543211', 'abc@travels.com', 'agency'),
-- ('user-id-3', 'Admin User', '+91-9876543212', 'admin@busgo.com', 'admin');

-- INSERT INTO public.agencies (user_id, agency_name, registration_number, status) VALUES
-- ('user-id-2', 'ABC Travels', 'REG-001', 'approved');
