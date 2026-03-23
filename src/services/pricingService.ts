/**
 * Dynamic Pricing Service
 * Calculates prices based on occupancy, booking timing, day of week, and festivals
 */

interface PricingFactors {
  basePrice: number;
  occupancyPercentage: number;
  daysUntilTrip: number;
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  isFestivalPeriod: boolean;
  isWeekend: boolean;
  isHoliday: boolean;
}

interface PriceBreakdown {
  basePrice: number;
  occupancyFactor: number;
  timeFactor: number;
  dayFactor: number;
  festivalFactor: number;
  finalPrice: number;
  discount: number;
  premium: number;
}

class DynamicPricingService {
  /**
   * Calculate dynamic price with all factors
   */
  public calculatePrice(factors: PricingFactors): number {
    const breakdown = this.getPriceBreakdown(factors);
    return breakdown.finalPrice;
  }

  /**
   * Get detailed price breakdown
   */
  public getPriceBreakdown(factors: PricingFactors): PriceBreakdown {
    // Occupancy factor: 1.0 - 1.3 (higher occupancy = higher price)
    const occupancyFactor = 1 + (factors.occupancyPercentage / 100) * 0.3;

    // Advance booking factor
    let timeFactor = 1;
    if (factors.daysUntilTrip >= 7) timeFactor = 0.85; // 15% discount
    else if (factors.daysUntilTrip >= 3) timeFactor = 0.95; // 5% discount
    else if (factors.daysUntilTrip === 2) timeFactor = 1.0; // Normal price
    else if (factors.daysUntilTrip === 1) timeFactor = 1.1; // 10% premium
    else timeFactor = 1.2; // 20% premium on day of travel

    // Day of week factor
    let dayFactor = 1;
    if (factors.dayOfWeek === 0 || factors.dayOfWeek === 6) {
      dayFactor = 1.15; // 15% weekend premium
    }

    // Festival period factor
    let festivalFactor = 1;
    if (factors.isFestivalPeriod) festivalFactor = 1.25; // 25% festival premium
    else if (factors.isHoliday) festivalFactor = 1.15; // 15% holiday premium

    // Calculate final price
    const finalPrice = Math.round(
      factors.basePrice * occupancyFactor * timeFactor * dayFactor * festivalFactor
    );

    // Calculate discount or premium
    const discount = factors.basePrice > finalPrice ? factors.basePrice - finalPrice : 0;
    const premium = finalPrice > factors.basePrice ? finalPrice - factors.basePrice : 0;

    return {
      basePrice: factors.basePrice,
      occupancyFactor,
      timeFactor,
      dayFactor,
      festivalFactor,
      finalPrice,
      discount,
      premium
    };
  }

  /**
   * Calculate price for boarding/dropping point variation
   */
  public calculatePointPrice(
    basePrice: number,
    distanceBetweenPoints: number,
    totalRouteDistance: number
  ): number {
    // Price is proportional to distance traveled
    return Math.round((basePrice * distanceBetweenPoints) / totalRouteDistance);
  }

  /**
   * Get price tier suggestion based on occupancy
   */
  public getPriceTierSuggestion(occupancyPercentage: number): string {
    if (occupancyPercentage >= 80) return 'PREMIUM'; // High demand
    if (occupancyPercentage >= 50) return 'STANDARD'; // Medium demand
    return 'ECONOMY'; // Low demand
  }

  /**
   * Estimate price for user (before booking)
   */
  public estimatePrice(
    basePrice: number,
    currentOccupancy: number,
    totalSeats: number,
    daysUntilTrip: number,
    tripDate: Date
  ): {
    estimatedPrice: number;
    priceRange: { min: number; max: number };
  } {
    const occupancyPercentage = (currentOccupancy / totalSeats) * 100;
    const dayOfWeek = tripDate.getDay();
    const isFestivalPeriod = this.isFestivalPeriod(tripDate);

    const breakdown = this.getPriceBreakdown({
      basePrice,
      occupancyPercentage,
      daysUntilTrip,
      dayOfWeek,
      isFestivalPeriod,
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
      isHoliday: this.isHoliday(tripDate)
    });

    // Calculate price range (min: early booking, max: last minute)
    const minPrice = Math.round(basePrice * 0.8); // Best discount
    const maxPrice = Math.round(basePrice * 1.7); // Peak pricing

    return {
      estimatedPrice: breakdown.finalPrice,
      priceRange: { min: minPrice, max: maxPrice }
    };
  }

  /**
   * Check if date is in festival period
   */
  private isFestivalPeriod(date: Date): boolean {
    const festivals = [
      { month: 0, day: 26 }, // Republic Day
      { month: 2, day: 8 }, // Maha Shivaratri
      { month: 3, day: 14 }, // Ambedkar Jayanti
      { month: 3, day: 17 }, // Ram Navami (approx)
      { month: 4, day: 1 }, // May Day
      { month: 7, day: 15 }, // Independence Day
      { month: 8, day: 2 }, // Janmashtami (approx)
      { month: 9, day: 2 }, // Ganesh Chaturthi (approx)
      { month: 9, day: 10 }, // Dussehra (approx)
      { month: 9, day: 24 }, // Diwali (approx)
      { month: 11, day: 25 } // Christmas
    ];

    return festivals.some(
      f => f.month === date.getMonth() && Math.abs(f.day - date.getDate()) <= 3
    );
  }

  /**
   * Check if date is a public holiday
   */
  private isHoliday(date: Date): boolean {
    const holidays = [
      { month: 0, day: 26 },
      { month: 2, day: 8 },
      { month: 3, day: 14 },
      { month: 7, day: 15 },
      { month: 11, day: 25 }
    ];

    return holidays.some(h => h.month === date.getMonth() && h.day === date.getDate());
  }
}

export const pricingService = new DynamicPricingService();
