-- ============================================
-- BusGo Database Schema for Supabase
-- ============================================

-- 1. SEAT LOCKS TABLE (for real-time seat locking)
CREATE TABLE IF NOT EXISTS public.seat_locks (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  schedule_id INT NOT NULL,
  seat_id VARCHAR(10) NOT NULL,
  user_id INT NOT NULL,
  lock_expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'released')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW()),
  UNIQUE(schedule_id, seat_id)
);

CREATE INDEX idx_seat_locks_schedule ON public.seat_locks(schedule_id);
CREATE INDEX idx_seat_locks_status_expires ON public.seat_locks(status, lock_expires_at);
CREATE INDEX idx_seat_locks_user ON public.seat_locks(user_id);

-- 2. BOARDING POINTS TABLE
CREATE TABLE IF NOT EXISTS public.boarding_points (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  route_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  latitude FLOAT,
  longitude FLOAT,
  distance_from_start INT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_boarding_points_route ON public.boarding_points(route_id);

-- 3. DROPPING POINTS TABLE
CREATE TABLE IF NOT EXISTS public.dropping_points (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  route_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  latitude FLOAT,
  longitude FLOAT,
  distance_from_start INT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_dropping_points_route ON public.dropping_points(route_id);

-- 4. PRICING RULES TABLE
CREATE TABLE IF NOT EXISTS public.pricing_rules (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  route_id INT,
  base_price DECIMAL(10, 2) NOT NULL,
  occupancy_threshold INT,
  price_multiplier FLOAT,
  day_of_week INT,
  is_festival BOOLEAN DEFAULT FALSE,
  is_holiday BOOLEAN DEFAULT FALSE,
  active_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_pricing_rules_route ON public.pricing_rules(route_id);

-- 5. BOOKINGS TABLE
CREATE TABLE IF NOT EXISTS public.bookings (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  pnr VARCHAR(20) UNIQUE NOT NULL,
  user_id INT NOT NULL,
  schedule_id INT NOT NULL,
  seat_ids TEXT NOT NULL, -- JSON array as string
  total_amount DECIMAL(10, 2) NOT NULL,
  booking_time TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW()),
  travel_time TIMESTAMP WITH TIME ZONE NOT NULL,
  status VARCHAR(20) DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'completed')),
  payment_method VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_bookings_user ON public.bookings(user_id);
CREATE INDEX idx_bookings_schedule ON public.bookings(schedule_id);
CREATE INDEX idx_bookings_status ON public.bookings(status);

-- 6. CANCELLATIONS TABLE
CREATE TABLE IF NOT EXISTS public.cancellations (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  booking_id BIGINT NOT NULL REFERENCES public.bookings(id),
  cancellation_time TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW()),
  hours_before_travel INT,
  refund_percentage INT,
  refund_amount DECIMAL(10, 2),
  cancellation_charge DECIMAL(10, 2),
  reason VARCHAR(255),
  status VARCHAR(20) DEFAULT 'initiated',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_cancellations_booking ON public.cancellations(booking_id);

-- 7. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id INT NOT NULL,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255),
  message TEXT,
  channels TEXT NOT NULL, -- JSON array as string
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_notifications_user ON public.notifications(user_id);
CREATE INDEX idx_notifications_created ON public.notifications(created_at DESC);

-- 8. TRIP TRACKING TABLE
CREATE TABLE IF NOT EXISTS public.trip_tracking (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  trip_id INT NOT NULL,
  bus_id INT NOT NULL,
  latitude FLOAT,
  longitude FLOAT,
  speed FLOAT,
  heading INT,
  eta TIMESTAMP WITH TIME ZONE,
  distance_remaining FLOAT,
  status VARCHAR(20),
  delay_minutes INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_trip_tracking_trip ON public.trip_tracking(trip_id);
CREATE INDEX idx_trip_tracking_created ON public.trip_tracking(created_at DESC);

-- 9. USERS TABLE
CREATE TABLE IF NOT EXISTS public.users (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  name VARCHAR(255),
  gender VARCHAR(20),
  email_notifications BOOLEAN DEFAULT TRUE,
  sms_notifications BOOLEAN DEFAULT TRUE,
  push_notifications BOOLEAN DEFAULT TRUE,
  quiet_hours_enabled BOOLEAN DEFAULT TRUE,
  quiet_hours_start VARCHAR(10),
  quiet_hours_end VARCHAR(10),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_users_email ON public.users(email);

-- 10. ANALYTICS TABLE
CREATE TABLE IF NOT EXISTS public.analytics (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  route_id INT,
  date DATE,
  total_bookings INT DEFAULT 0,
  total_revenue DECIMAL(15, 2) DEFAULT 0,
  total_passengers INT DEFAULT 0,
  occupancy_percentage FLOAT,
  cancellation_count INT DEFAULT 0,
  average_rating FLOAT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_analytics_route_date ON public.analytics(route_id, date);

-- 11. RATINGS & REVIEWS TABLE
CREATE TABLE IF NOT EXISTS public.ratings (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  bus_id INT NOT NULL,
  user_id INT NOT NULL,
  booking_id BIGINT REFERENCES public.bookings(id),
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  cleanliness INT CHECK (cleanliness >= 1 AND cleanliness <= 5),
  comfort INT CHECK (comfort >= 1 AND comfort <= 5),
  driver_behavior INT CHECK (driver_behavior >= 1 AND driver_behavior <= 5),
  review_text TEXT,
  would_recommend BOOLEAN DEFAULT TRUE,
  helpful_count INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_ratings_bus ON public.ratings(bus_id);
CREATE INDEX idx_ratings_user ON public.ratings(user_id);
CREATE INDEX idx_ratings_created ON public.ratings(created_at DESC);

-- 12. SEAT PREFERENCES TABLE
CREATE TABLE IF NOT EXISTS public.seat_preferences (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id INT NOT NULL,
  preferred_position VARCHAR(20) NOT NULL CHECK (preferred_position IN ('window', 'aisle', 'any')),
  preferred_side VARCHAR(10) CHECK (preferred_side IN ('left', 'right', 'any')),
  avoid_lower_berth BOOLEAN DEFAULT FALSE,
  avoid_upper_berth BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_seat_preferences_user ON public.seat_preferences(user_id);

-- 13. PASSENGER PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.passenger_profiles (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id INT NOT NULL,
  passenger_name VARCHAR(255) NOT NULL,
  age INT,
  gender VARCHAR(20),
  phone VARCHAR(20),
  id_type VARCHAR(50) CHECK (id_type IN ('aadhar', 'passport', 'license', 'voter_id')),
  id_number VARCHAR(50),
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_passenger_profiles_user ON public.passenger_profiles(user_id);

-- 14. TRIP SCHEDULE TABLE (Multiple trips per bus, per day)
CREATE TABLE IF NOT EXISTS public.trip_schedule (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  bus_id INT NOT NULL,
  route_id INT NOT NULL,
  trip_number INT NOT NULL,
  departure_time TIME NOT NULL,
  arrival_time TIME NOT NULL,
  trip_date DATE NOT NULL,
  available_seats INT DEFAULT 40,
  total_seats INT DEFAULT 40,
  base_fare DECIMAL(10, 2) NOT NULL,
  status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'running', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::TEXT, NOW())
);

CREATE INDEX idx_trip_schedule_bus ON public.trip_schedule(bus_id);
CREATE INDEX idx_trip_schedule_route ON public.trip_schedule(route_id);
CREATE INDEX idx_trip_schedule_date ON public.trip_schedule(trip_date);
CREATE INDEX idx_trip_schedule_status ON public.trip_schedule(status);

-- Enable RLS (Row Level Security) if needed for production
-- ALTER TABLE public.seat_locks ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Create sample data for testing
INSERT INTO public.boarding_points (route_id, name, address, latitude, longitude, distance_from_start) VALUES
(1, 'Chennai Central', 'Central Railway Station', 13.0827, 80.2707, 0),
(1, 'Koyambedu', 'Koyambedu Bus Stand', 13.0427, 80.2067, 10),
(1, 'Tambaram', 'Tambaram Railway Station', 12.9102, 80.1431, 45),
(1, 'Chengalpattu', 'Main Road, Chengalpattu', 12.6753, 80.1963, 65);

INSERT INTO public.dropping_points (route_id, name, address, latitude, longitude, distance_from_start) VALUES
(1, 'Majestic', 'Majestic Bus Station, Bangalore', 12.9689, 77.5941, 350),
(1, 'Whitefield', 'Whitefield Area, Bangalore', 12.9698, 77.7499, 370),
(1, 'Silk Board', 'Silk Board, Bangalore', 12.9352, 77.6245, 360);
