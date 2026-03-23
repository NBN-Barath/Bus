import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { tripTrackingService, TripTrackingData } from '@/services/tripTrackingService';
import { AlertCircle, Clock, MapPin, Zap } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface TripTrackingMapProps {
  tripId: number;
  busName: string;
}

export const TripTrackingMap: React.FC<TripTrackingMapProps> = ({ tripId, busName }) => {
  const [trackingData, setTrackingData] = useState<TripTrackingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);

    try {
      // Start tracking
      tripTrackingService.startTracking(tripId, 'ws://localhost:8080/track');

      // Subscribe to updates
      const unsubscribe = tripTrackingService.subscribe(tripId, (data) => {
        setTrackingData(data);
        setIsLoading(false);
      });

      // Simulate tracking for demo
      const stopSimulation = tripTrackingService.simulateTracking(tripId, 3000);

      return () => {
        unsubscribe();
        stopSimulation();
        tripTrackingService.stopTracking(tripId);
      };
    } catch (err) {
      setError('Failed to start tracking');
      setIsLoading(false);
    }
  }, [tripId]);

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="pt-6">
          <div className="flex justify-center items-center h-96">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardContent className="pt-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  if (!trackingData) {
    return (
      <Card className="w-full">
        <CardContent className="pt-6">
          <div className="text-center text-gray-500">No tracking data available</div>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'delayed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'in_progress':
        return 'On the Way';
      case 'not_started':
        return 'Not Started';
      case 'completed':
        return 'Completed';
      case 'delayed':
        return 'Delayed';
      default:
        return status;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Live Trip Tracking
            </CardTitle>
            <CardDescription>{busName}</CardDescription>
          </div>
          <Badge className={getStatusColor(trackingData.status)}>
            {getStatusLabel(trackingData.status)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Map Area (Placeholder) */}
        <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
          <div className="text-center">
            <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">
              Map view: {trackingData.currentLocation.latitude.toFixed(4)}, 
              {trackingData.currentLocation.longitude.toFixed(4)}
            </p>
          </div>
        </div>

        {/* Delay Alert */}
        {trackingData.delay > 0 && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Bus is running {trackingData.delay} minutes behind schedule
            </AlertDescription>
          </Alert>
        )}

        {/* Tracking Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Speed */}
          <div className="rounded-lg bg-blue-50 p-4 border border-blue-200">
            <div className="flex items-center justify-between mb-1">
              <Zap className="h-4 w-4 text-blue-600" />
            </div>
            <p className="text-xs text-gray-600">Current Speed</p>
            <p className="text-2xl font-bold text-blue-600">
              {Math.round(trackingData.speed)} km/h
            </p>
          </div>

          {/* Distance Remaining */}
          <div className="rounded-lg bg-green-50 p-4 border border-green-200">
            <p className="text-xs text-gray-600">Distance Remaining</p>
            <p className="text-2xl font-bold text-green-600">
              {trackingData.distance.toFixed(1)} km
            </p>
          </div>

          {/* Time Remaining */}
          <div className="rounded-lg bg-orange-50 p-4 border border-orange-200">
            <Clock className="h-4 w-4 text-orange-600 mb-1" />
            <p className="text-xs text-gray-600">ETA</p>
            <p className="text-sm font-bold text-orange-600">
              {trackingData.eta.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>

          {/* Accuracy */}
          <div className="rounded-lg bg-purple-50 p-4 border border-purple-200">
            <p className="text-xs text-gray-600">Update Accuracy</p>
            <p className="text-lg font-bold text-purple-600">
              {trackingData.etaAccuracy === 'high'
                ? '✓ High'
                : trackingData.etaAccuracy === 'medium'
                  ? '◐ Medium'
                  : '○ Low'}
            </p>
          </div>
        </div>

        {/* Location Details */}
        <div className="rounded-lg bg-gray-50 p-4 space-y-2">
          <h3 className="font-semibold text-sm">Current Location</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <p className="text-xs text-gray-600">Latitude</p>
              <p className="font-mono">{trackingData.currentLocation.latitude.toFixed(6)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Longitude</p>
              <p className="font-mono">{trackingData.currentLocation.longitude.toFixed(6)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Heading</p>
              <p className="font-mono">{Math.round(trackingData.heading)}°</p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Last Updated</p>
              <p className="font-mono text-xs">
                {trackingData.currentLocation.timestamp.toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="rounded-lg bg-blue-50 p-4 text-sm">
          <h3 className="font-semibold mb-2">Trip Information</h3>
          <div className="space-y-1 text-xs">
            <p>
              <span className="font-medium">Trip ID:</span> {trackingData.tripId}
            </p>
            <p>
              <span className="font-medium">Bus ID:</span> {trackingData.busId}
            </p>
            <p>
              <span className="font-medium">Status:</span> {trackingData.status}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
