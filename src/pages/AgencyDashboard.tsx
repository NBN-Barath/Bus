import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/lib/supabase-client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { LogOut, Plus, Bus, TrendingUp, Users, DollarSign, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Bus {
  id: number;
  bus_number: string;
  registration_number: string;
  total_seats: number;
  bus_type: string;
}

interface Booking {
  id: string;
  pnr: string;
  total_amount: number;
  booking_time: string;
  travel_time: string;
  status: string;
  passenger_name: string;
  passenger_phone: string;
}

const AgencyDashboard = () => {
  const { profile, agency, logout } = useAuth();
  const navigate = useNavigate();
  const [buses, setBuses] = useState<Bus[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBuses: 0,
    totalBookings: 0,
    totalRevenue: 0,
    activeBookings: 0,
  });

  useEffect(() => {
    if (agency) {
      fetchDashboardData();
    }
  }, [agency]);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);

      // Fetch buses
      const { data: busesData, error: busesError } = await supabase
        .from('buses')
        .select('*')
        .eq('agency_id', agency?.id);

      if (busesError) throw busesError;
      setBuses(busesData || []);

      // Fetch bookings for this agency
      const { data: bookingsData, error: bookingsError } = await supabase
        .from('bookings')
        .select(
          `
          id,
          pnr,
          total_amount,
          booking_time,
          travel_time,
          status,
          profiles(name, phone)
        `
        )
        .eq('agency_id', agency?.id)
        .order('booking_time', { ascending: false });

      if (bookingsError) throw bookingsError;

      const transformedBookings = bookingsData?.map((booking: any) => ({
        id: booking.id,
        pnr: booking.pnr,
        total_amount: booking.total_amount,
        booking_time: booking.booking_time,
        travel_time: booking.travel_time,
        status: booking.status,
        passenger_name: booking.profiles?.name || 'Unknown',
        passenger_phone: booking.profiles?.phone || 'N/A',
      })) || [];

      setBookings(transformedBookings);

      // Calculate stats
      const totalRevenue = transformedBookings.reduce((sum, b) => sum + b.total_amount, 0);
      const activeBookings = transformedBookings.filter((b) => b.status === 'confirmed').length;

      setStats({
        totalBuses: busesData?.length || 0,
        totalBookings: transformedBookings.length,
        totalRevenue,
        activeBookings,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!agency) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <AlertCircle className="w-12 h-12 text-orange-600 mx-auto" />
              <p className="font-semibold">Agency Not Found</p>
              <p className="text-sm text-muted-foreground">
                Your agency account is not properly set up. Please contact support.
              </p>
              <Button onClick={handleLogout}>Logout</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <div className="mmt-gradient py-8 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-primary-foreground">{agency.agency_name}</h1>
              <div className="flex items-center gap-2 mt-2">
                <Badge
                  className={
                    agency.status === 'approved'
                      ? 'bg-green-500'
                      : agency.status === 'pending'
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                  }
                >
                  {agency.status.charAt(0).toUpperCase() + agency.status.slice(1)}
                </Badge>
                <p className="text-primary-foreground/70">
                  {agency.status === 'pending' && 'Awaiting admin approval to add buses'}
                  {agency.status === 'approved' && 'Ready to operate'}
                </p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="gap-2 text-primary-foreground border-primary-foreground hover:bg-primary-foreground/10"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Bus className="w-4 h-4" /> Total Buses
                </p>
                <p className="text-3xl font-bold text-foreground">{stats.totalBuses}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" /> Total Bookings
                </p>
                <p className="text-3xl font-bold text-foreground">{stats.totalBookings}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <DollarSign className="w-4 h-4" /> Total Revenue
                </p>
                <p className="text-3xl font-bold text-foreground">₹{stats.totalRevenue}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Users className="w-4 h-4" /> Active Bookings
                </p>
                <p className="text-3xl font-bold text-foreground">{stats.activeBookings}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="buses" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="buses">Buses</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Buses Tab */}
          <TabsContent value="buses" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Your Buses</h2>
              {agency.status === 'approved' && (
                <Button onClick={() => navigate('/agency/add-bus')} className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Bus
                </Button>
              )}
            </div>

            {agency.status !== 'approved' && (
              <Card className="bg-yellow-50 border-yellow-200">
                <CardContent className="pt-6">
                  <p className="text-sm text-yellow-800">
                    Your agency is not approved yet. Once approved by admin, you can add buses and manage routes.
                  </p>
                </CardContent>
              </Card>
            )}

            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading buses...</p>
              </div>
            ) : buses.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-muted-foreground mb-4">No buses added yet</p>
                  {agency.status === 'approved' && (
                    <Button onClick={() => navigate('/agency/add-bus')}>Add First Bus</Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {buses.map((bus) => (
                  <Card key={bus.id}>
                    <CardContent className="pt-6">
                      <div className="space-y-2">
                        <p className="font-bold text-lg">{bus.bus_number}</p>
                        <p className="text-sm text-muted-foreground">
                          Registration: {bus.registration_number}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Type: {bus.bus_type} | Seats: {bus.total_seats}
                        </p>
                        <div className="pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/agency/bus/${bus.id}`)}
                          >
                            Manage
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-4">
            <h2 className="text-2xl font-bold">Recent Bookings</h2>

            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading bookings...</p>
              </div>
            ) : bookings.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-muted-foreground">No bookings yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {bookings.map((booking) => (
                  <Card key={booking.id}>
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">PNR</p>
                          <p className="font-mono font-bold">{booking.pnr}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Passenger</p>
                          <p className="font-semibold">{booking.passenger_name}</p>
                          <p className="text-xs text-muted-foreground">{booking.passenger_phone}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Amount</p>
                          <p className="text-lg font-bold">₹{booking.total_amount}</p>
                        </div>
                        <div className="flex items-end gap-2">
                          <Badge
                            className={
                              booking.status === 'confirmed'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }
                          >
                            {booking.status}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4">
            <h2 className="text-2xl font-bold">Agency Settings</h2>
            <Card>
              <CardHeader>
                <CardTitle>Agency Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground">Agency Name</label>
                  <p className="font-semibold">{agency.agency_name}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Registration Number</label>
                  <p className="font-semibold">{agency.registration_number || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Email</label>
                  <p className="font-semibold">{agency.email || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Phone</label>
                  <p className="font-semibold">{agency.phone || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Address</label>
                  <p className="font-semibold">
                    {agency.address}, {agency.city}, {agency.state} - {agency.pincode}
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AgencyDashboard;
