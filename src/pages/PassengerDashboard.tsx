import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/lib/supabase-client';
import { MapPin, Calendar, Clock, DollarSign, LogOut, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface PassengerBooking {
  id: string;
  pnr: string;
  total_amount: number;
  booking_time: string;
  travel_time: string;
  status: string;
  source_city: string;
  destination_city: string;
  agency_name: string;
}

const PassengerDashboard = () => {
  const { profile, user, logout } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<PassengerBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user]);

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('bookings')
        .select(
          `
          id,
          pnr,
          total_amount,
          booking_time,
          travel_time,
          status,
          agency_id,
          agencies(agency_name),
          trip_schedule(
            trip_schedule_id,
            routes(
              source_city,
              destination_city
            )
          )
        `
        )
        .eq('user_id', user?.id)
        .order('travel_time', { ascending: false });

      if (error) throw error;

      // Transform the data
      const transformedBookings = data?.map((booking: any) => ({
        id: booking.id,
        pnr: booking.pnr,
        total_amount: booking.total_amount,
        booking_time: booking.booking_time,
        travel_time: booking.travel_time,
        status: booking.status,
        source_city: booking.trip_schedule?.routes?.source_city || 'N/A',
        destination_city: booking.trip_schedule?.routes?.destination_city || 'N/A',
        agency_name: booking.agencies?.agency_name || 'Unknown Agency',
      })) || [];

      setBookings(transformedBookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <div className="mmt-gradient py-8 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-primary-foreground">Welcome, {profile?.name}!</h1>
              <p className="text-primary-foreground/70 mt-1">Manage your bookings and trips</p>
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
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Total Bookings</p>
                <p className="text-3xl font-bold text-foreground">{bookings.length}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Active Trips</p>
                <p className="text-3xl font-bold text-foreground">
                  {bookings.filter((b) => b.status === 'confirmed').length}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Total Spent</p>
                <p className="text-3xl font-bold text-foreground">
                  ₹{bookings.reduce((sum, b) => sum + b.total_amount, 0)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Completed</p>
                <p className="text-3xl font-bold text-foreground">
                  {bookings.filter((b) => b.status === 'completed').length}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="mb-8">
          <Button onClick={() => navigate('/search')} className="gap-2">
            <Plus className="w-4 h-4" />
            Book New Ticket
          </Button>
        </div>

        {/* Bookings List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Bookings</CardTitle>
            <CardDescription>All your bus tickets and reservations</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <p className="text-muted-foreground">Loading bookings...</p>
              </div>
            ) : bookings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <p className="text-muted-foreground mb-4">No bookings yet</p>
                <Button onClick={() => navigate('/search')}>Search and Book</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <Card key={booking.id} className="overflow-hidden">
                    <CardContent className="p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                        {/* Left Side - Route Info */}
                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <MapPin className="w-5 h-5 text-primary" />
                            <div>
                              <p className="font-semibold text-foreground">
                                {booking.source_city} → {booking.destination_city}
                              </p>
                              <p className="text-sm text-muted-foreground">{booking.agency_name}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5 text-muted-foreground" />
                            <p className="text-sm">
                              {new Date(booking.travel_time).toLocaleDateString('en-IN', {
                                weekday: 'short',
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </p>
                          </div>

                          <div className="flex items-center gap-3">
                            <Clock className="w-5 h-5 text-muted-foreground" />
                            <p className="text-sm">
                              Departure: {new Date(booking.travel_time).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>

                        {/* Right Side - Booking Details */}
                        <div className="space-y-3 text-right">
                          <div>
                            <p className="text-sm text-muted-foreground">PNR</p>
                            <p className="font-mono font-bold text-lg text-foreground">{booking.pnr}</p>
                          </div>

                          <div className="flex items-center justify-end gap-3">
                            <div>
                              <p className="text-sm text-muted-foreground">Amount</p>
                              <p className="text-lg font-bold text-foreground">₹{booking.total_amount}</p>
                            </div>
                            <Badge className={getStatusColor(booking.status)}>
                              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      {booking.status === 'confirmed' && (
                        <div className="mt-4 pt-4 border-t border-border">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/booking/${booking.id}`)}
                          >
                            View Details
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default PassengerDashboard;
