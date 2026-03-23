/**
 * Trip Tracking Service
 * Manages real-time bus location tracking and ETA calculation
 */

interface GPSLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: Date;
}

interface TripTrackingData {
  tripId: number;
  busId: number;
  currentLocation: GPSLocation;
  speed: number; // km/h
  heading: number; // 0-360 degrees
  eta: Date;
  etaAccuracy: string; // 'high', 'medium', 'low'
  distance: number; // km to destination
  status: 'not_started' | 'in_progress' | 'completed' | 'delayed';
  delay: number; // minutes
}

interface TrackingRoute {
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number };
  waypoints: Array<{ lat: number; lng: number }>;
  totalDistance: number; // km
  estimatedDuration: number; // minutes
}

class TripTrackingService {
  private trackingUpdates = new Map<number, TripTrackingData>();
  private wsConnections = new Map<number, WebSocket>();

  /**
   * Start tracking a trip
   */
  public startTracking(tripId: number, wsEndpoint: string): void {
    console.log(`🚌 Starting tracking for trip ${tripId}`);

    const ws = new WebSocket(wsEndpoint);

    ws.onopen = () => {
      console.log(`✅ WebSocket connected for trip ${tripId}`);
      ws.send(JSON.stringify({ action: 'subscribe', tripId }));
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data) as TripTrackingData;
      this.trackingUpdates.set(tripId, data);
      this.notifySubscribers(tripId, data);
    };

    ws.onerror = (error) => {
      console.error(`❌ WebSocket error for trip ${tripId}:`, error);
    };

    ws.onclose = () => {
      console.log(`🔌 WebSocket closed for trip ${tripId}`);
      this.wsConnections.delete(tripId);
    };

    this.wsConnections.set(tripId, ws);
  }

  /**
   * Stop tracking a trip
   */
  public stopTracking(tripId: number): void {
    const ws = this.wsConnections.get(tripId);
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ action: 'unsubscribe', tripId }));
      ws.close();
    }
    this.trackingUpdates.delete(tripId);
  }

  /**
   * Get current trip tracking data
   */
  public getTrackingData(tripId: number): TripTrackingData | null {
    return this.trackingUpdates.get(tripId) || null;
  }

  /**
   * Calculate ETA based on current location and route
   */
  public calculateETA(
    currentLocation: GPSLocation,
    destination: { lat: number; lng: number },
    averageSpeed: number // km/h
  ): {
    eta: Date;
    distanceRemaining: number;
    timeRemaining: number;
    accuracy: string;
  } {
    // Calculate distance using Haversine formula
    const distanceRemaining = this.calculateDistance(
      currentLocation.latitude,
      currentLocation.longitude,
      destination.lat,
      destination.lng
    );

    // Calculate time in minutes
    const timeRemaining = (distanceRemaining / averageSpeed) * 60;

    // Create ETA
    const eta = new Date();
    eta.setMinutes(eta.getMinutes() + Math.ceil(timeRemaining));

    // Determine accuracy based on speed and distance
    let accuracy = 'low';
    if (averageSpeed > 0 && distanceRemaining < 50) accuracy = 'high';
    else if (averageSpeed > 0 && distanceRemaining < 100) accuracy = 'medium';

    return {
      eta,
      distanceRemaining: Math.round(distanceRemaining * 10) / 10,
      timeRemaining: Math.ceil(timeRemaining),
      accuracy
    };
  }

  /**
   * Calculate distance between two coordinates (Haversine formula)
   */
  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Convert degrees to radians
   */
  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Detect if trip is delayed
   */
  public isDelayed(expectedETA: Date, currentETA: Date): {
    isDelayed: boolean;
    delayMinutes: number;
  } {
    const diff = (currentETA.getTime() - expectedETA.getTime()) / (1000 * 60);
    return {
      isDelayed: diff > 5, // More than 5 minutes
      delayMinutes: diff > 0 ? Math.ceil(diff) : 0
    };
  }

  /**
   * Get trip route
   */
  public async getRoute(
    origin: { lat: number; lng: number },
    destination: { lat: number; lng: number }
  ): Promise<TrackingRoute> {
    // Mock route - would use real routing service like Google Maps API
    const distance = this.calculateDistance(
      origin.lat,
      origin.lng,
      destination.lat,
      destination.lng
    );

    return {
      origin,
      destination,
      waypoints: [origin, destination],
      totalDistance: distance,
      estimatedDuration: Math.ceil((distance / 60) * 60) // Assume 60 km/h average
    };
  }

  /**
   * Get route polyline for map display
   */
  public getRoutePolyline(route: TrackingRoute): string {
    // This would return an encoded polyline from a routing service
    // For now, returning a simple representation
    return `${route.origin.lat},${route.origin.lng};${route.destination.lat},${route.destination.lng}`;
  }

  /**
   * Subscribe to tracking updates
   */
  private subscribers = new Map<number, Set<(data: TripTrackingData) => void>>();

  public subscribe(tripId: number, callback: (data: TripTrackingData) => void): () => void {
    if (!this.subscribers.has(tripId)) {
      this.subscribers.set(tripId, new Set());
    }

    this.subscribers.get(tripId)!.add(callback);

    // Return unsubscribe function
    return () => {
      this.subscribers.get(tripId)?.delete(callback);
    };
  }

  /**
   * Notify all subscribers of tracking update
   */
  private notifySubscribers(tripId: number, data: TripTrackingData): void {
    this.subscribers.get(tripId)?.forEach(callback => callback(data));
  }

  /**
   * Simulate GPS tracking for demo
   */
  public simulateTracking(tripId: number, interval: number = 5000): () => void {
    let count = 0;
    const intervalId = setInterval(() => {
      const data: TripTrackingData = {
        tripId,
        busId: 1,
        currentLocation: {
          latitude: 13.0827 + (Math.random() - 0.5) * 0.1,
          longitude: 80.2707 + (Math.random() - 0.5) * 0.1,
          accuracy: 20,
          timestamp: new Date()
        },
        speed: 60 + Math.random() * 20,
        heading: Math.random() * 360,
        eta: new Date(Date.now() + (60 - count * 5) * 60000),
        etaAccuracy: count < 10 ? 'high' : 'medium',
        distance: Math.max(0, 60 - count * 5),
        status: count >= 12 ? 'completed' : 'in_progress',
        delay: Math.random() > 0.8 ? 5 : 0
      };

      this.notifySubscribers(tripId, data);
      count++;
    }, interval);

    return () => clearInterval(intervalId);
  }
}

export const tripTrackingService = new TripTrackingService();
