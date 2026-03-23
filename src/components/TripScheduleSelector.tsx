import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, MapPin, Users, Zap } from 'lucide-react';

interface TripSchedule {
  id: string;
  busNumber: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  totalSeats: number;
  availableSeats: number;
  price: number;
  status: 'scheduled' | 'running' | 'completed' | 'cancelled';
  amenities: string[];
}

interface TripSelectorProps {
  from: string;
  to: string;
  date: string;
  onSelectTrip?: (trip: TripSchedule) => void;
  selectedTripId?: string;
}

export const TripScheduleSelector: React.FC<TripSelectorProps> = ({
  from,
  to,
  date,
  onSelectTrip,
  selectedTripId,
}) => {
  // Mock trip data - in real app, fetch from API
  const [trips] = useState<TripSchedule[]>([
    {
      id: 'trip-1',
      busNumber: 'BUS-001-AC',
      departureTime: '06:00 AM',
      arrivalTime: '02:30 PM',
      duration: '8h 30m',
      totalSeats: 40,
      availableSeats: 12,
      price: 599,
      status: 'scheduled',
      amenities: ['WiFi', 'Water', 'Pillow'],
    },
    {
      id: 'trip-2',
      busNumber: 'BUS-102-AC',
      departureTime: '09:30 AM',
      arrivalTime: '06:00 PM',
      duration: '8h 30m',
      totalSeats: 40,
      availableSeats: 8,
      price: 679,
      status: 'scheduled',
      amenities: ['WiFi', 'Water', 'Pillow', 'Blanket', 'Port Charger'],
    },
    {
      id: 'trip-3',
      busNumber: 'BUS-203-AC',
      departureTime: '02:00 PM',
      arrivalTime: '10:30 PM',
      duration: '8h 30m',
      totalSeats: 40,
      availableSeats: 25,
      price: 549,
      status: 'scheduled',
      amenities: ['Water', 'Pillow'],
    },
    {
      id: 'trip-4',
      busNumber: 'BUS-304-SLEEPER',
      departureTime: '11:00 PM',
      arrivalTime: '07:30 AM',
      duration: '8h 30m',
      totalSeats: 28,
      availableSeats: 5,
      price: 899,
      status: 'scheduled',
      amenities: ['WiFi', 'Water', 'Blanket', 'Reading Light', 'USB Charging'],
    },
  ]);

  const [selected, setSelected] = useState<string | undefined>(selectedTripId);

  const handleSelect = (tripId: string) => {
    setSelected(tripId);
    const selectedTrip = trips.find((t) => t.id === tripId);
    if (selectedTrip && onSelectTrip) {
      onSelectTrip(selectedTrip);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'running':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getOccupancyPercent = (available: number, total: number) => {
    return Math.round(((total - available) / total) * 100);
  };

  const occupancyThreshold = (trip: TripSchedule) => {
    const percent = getOccupancyPercent(trip.availableSeats, trip.totalSeats);
    if (percent >= 80) return 'text-red-600 font-semibold';
    if (percent >= 50) return 'text-orange-600 font-semibold';
    return 'text-green-600 font-semibold';
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-lg font-semibold">
          <MapPin className="h-5 w-5 text-blue-600" />
          {from} → {to}
        </div>
        <p className="text-sm text-gray-600">
          {new Date(date).toLocaleDateString('en-IN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      {/* Trips List */}
      <div className="space-y-3">
        {trips.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="pt-12 pb-12 text-center">
              <Zap className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-600 mb-4">No trips available for this route</p>
            </CardContent>
          </Card>
        ) : (
          trips.map((trip) => (
            <Card
              key={trip.id}
              className={`cursor-pointer transition-all ${
                selected === trip.id
                  ? 'border-green-500 border-2 bg-green-50'
                  : 'hover:shadow-lg'
              }`}
              onClick={() => handleSelect(trip.id)}
            >
              <CardContent className="pt-6">
                {/* Top Section - Time and Status */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    {/* Departure Time */}
                    <div className="text-center">
                      <p className="text-xl font-bold">{trip.departureTime}</p>
                      <p className="text-xs text-gray-600">Depart</p>
                    </div>

                    {/* Arrow and Duration */}
                    <div className="text-center">
                      <p className="text-xs text-gray-600 mb-1">{'→'}</p>
                      <p className="text-xs font-semibold text-gray-700">{trip.duration}</p>
                    </div>

                    {/* Arrival Time */}
                    <div className="text-center">
                      <p className="text-xl font-bold">{trip.arrivalTime}</p>
                      <p className="text-xs text-gray-600">Arrive</p>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <Badge className={getStatusColor(trip.status)}>
                    {trip.status.charAt(0).toUpperCase() + trip.status.slice(1)}
                  </Badge>
                </div>

                {/* Middle Section - Bus and Amenities */}
                <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-200 mb-4">
                  {/* Bus Number */}
                  <div>
                    <p className="text-xs text-gray-600">Bus</p>
                    <p className="font-semibold text-gray-900">{trip.busNumber}</p>
                  </div>

                  {/* Amenities */}
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Amenities</p>
                    <div className="flex flex-wrap gap-1">
                      {trip.amenities.slice(0, 2).map((amenity, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {amenity}
                        </Badge>
                      ))}
                      {trip.amenities.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{trip.amenities.length - 2}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Section - Seats and Price */}
                <div className="flex items-center justify-between">
                  {/* Seats Info */}
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="text-sm">
                        <span className="font-semibold">{trip.availableSeats}</span>
                        <span className="text-gray-600"> seats left</span>
                      </p>
                      <div className="w-32 h-2 bg-gray-200 rounded-full mt-1">
                        <div
                          className={`h-full rounded-full transition-all ${
                            getOccupancyPercent(trip.availableSeats, trip.totalSeats) >= 80
                              ? 'bg-red-500'
                              : getOccupancyPercent(trip.availableSeats, trip.totalSeats) >= 50
                                ? 'bg-orange-500'
                                : 'bg-green-500'
                          }`}
                          style={{
                            width: `${getOccupancyPercent(trip.availableSeats, trip.totalSeats)}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  {/* Price and Selection */}
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${occupancyThreshold(trip)}`}>
                      ₹{trip.price}
                    </p>
                    <p className="text-xs text-gray-600">per seat</p>

                    {/* Selection Indicator */}
                    {selected === trip.id && (
                      <div className="mt-2">
                        <Badge className="bg-green-600">Selected</Badge>
                      </div>
                    )}
                  </div>
                </div>

                {/* Booking Button */}
                {trip.availableSeats === 0 && (
                  <Button disabled className="w-full mt-4" variant="outline">
                    Sold Out
                  </Button>
                )}
                {selected !== trip.id && trip.availableSeats > 0 && (
                  <Button className="w-full mt-4">Select This Trip</Button>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Info Box */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-4 pb-4">
          <div className="flex gap-3">
            <Clock className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-700 space-y-1">
              <p className="font-semibold">💡 Tip</p>
              <p>
                Early morning and afternoon trips are usually less crowded. Sleeper buses offer
                more comfort for long-distance journeys.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      {selected && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-4 pb-4">
            {trips.find((t) => t.id === selected) && (
              <div className="space-y-2 text-sm">
                <p className="font-semibold text-green-900">✓ Trip Selected</p>
                <p className="text-gray-700">
                  Journey: {trips.find((t) => t.id === selected)?.departureTime} to{' '}
                  {trips.find((t) => t.id === selected)?.arrivalTime} on{' '}
                  {new Date(date).toLocaleDateString('en-IN', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </p>
                <p className="text-gray-700">
                  Bus: {trips.find((t) => t.id === selected)?.busNumber}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
