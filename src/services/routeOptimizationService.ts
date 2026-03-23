/**
 * Route Optimization Service
 * Optimizes bus routes based on demand, distance, and other factors
 */

interface BusStop {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  demand: number; // bookings
  priority: number; // 1-10
}

interface OptimizedRoute {
  stops: BusStop[];
  totalDistance: number;
  estimatedTime: number;
  efficiency: number; // 0-100
}

class RouteOptimizationService {
  /**
   * Optimize route based on multiple factors
   */
  public optimizeRoute(stops: BusStop[], baseDistance: number): OptimizedRoute {
    // Sort by demand and priority
    const optimized = this.sortByDemandAndPriority(stops);

    // Calculate total distance
    const totalDistance = this.calculateTotalDistance(optimized);

    // Estimate time (assuming 60 km/h average)
    const estimatedTime = Math.ceil((totalDistance / 60) * 60);

    // Calculate efficiency score
    const efficiency = this.calculateEfficiency(totalDistance, baseDistance, optimized);

    return {
      stops: optimized,
      totalDistance,
      estimatedTime,
      efficiency,
    };
  }

  /**
   * Sort stops by demand and priority
   */
  private sortByDemandAndPriority(stops: BusStop[]): BusStop[] {
    return [...stops].sort((a, b) => {
      const scoreA = a.demand * (a.priority / 10);
      const scoreB = b.demand * (b.priority / 10);
      return scoreB - scoreA;
    });
  }

  /**
   * Calculate total distance for a route
   */
  private calculateTotalDistance(stops: BusStop[]): number {
    let total = 0;
    for (let i = 0; i < stops.length - 1; i++) {
      total += this.distance(stops[i], stops[i + 1]);
    }
    return total;
  }

  /**
   * Calculate distance between two stops
   */
  private distance(stop1: BusStop, stop2: BusStop): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(stop2.latitude - stop1.latitude);
    const dLon = this.toRad(stop2.longitude - stop1.longitude);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(stop1.latitude)) *
        Math.cos(this.toRad(stop2.latitude)) *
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
   * Calculate route efficiency score
   */
  private calculateEfficiency(
    totalDistance: number,
    baseDistance: number,
    stops: BusStop[]
  ): number {
    const distanceEfficiency = (baseDistance / totalDistance) * 100;
    const demandEfficiency =
      (stops.reduce((sum, stop) => sum + stop.demand, 0) / (stops.length * 50)) * 100;

    // Weighted average: 60% distance, 40% demand
    return Math.min(100, Math.round(distanceEfficiency * 0.6 + demandEfficiency * 0.4));
  }

  /**
   * Get optimized routes for multiple buses
   */
  public optimizeMultipleRoutes(
    stops: BusStop[],
    numberOfBuses: number,
    totalDistance: number
  ): OptimizedRoute[] {
    const routes: OptimizedRoute[] = [];

    // Simple clustering: divide stops into equal groups
    const stopsPerBus = Math.ceil(stops.length / numberOfBuses);

    for (let i = 0; i < numberOfBuses; i++) {
      const start = i * stopsPerBus;
      const end = Math.min(start + stopsPerBus, stops.length);
      const busStops = stops.slice(start, end);

      routes.push(this.optimizeRoute(busStops, totalDistance / numberOfBuses));
    }

    return routes;
  }
}

export const routeOptimizationService = new RouteOptimizationService();
