/**
 * Cancellation & Refund Service
 * Handles booking cancellations and calculates refunds
 */

interface Booking {
  id: number;
  pnr: string;
  amount: number;
  bookingTime: Date;
  travelTime: Date;
  status: 'confirmed' | 'cancelled' | 'completed';
}

interface RefundCalculation {
  bookingId: number;
  originalAmount: number;
  refundPercentage: number;
  refundAmount: number;
  cancellationCharge: number;
  reason: string;
  timeToTravel: string;
  eligible: boolean;
}

class CancellationService {
  /**
   * Calculate refund amount based on cancellation time
   */
  public calculateRefund(booking: Booking): RefundCalculation {
    const now = new Date();
    const hoursBeforeTravel = this.getHoursDifference(now, booking.travelTime);
    const daysBeforeTravel = Math.floor(hoursBeforeTravel / 24);

    let refundPercentage = 0;
    let reason = '';

    if (hoursBeforeTravel > 72) {
      // More than 3 days
      refundPercentage = 95;
      reason = 'More than 72 hours before departure';
    } else if (hoursBeforeTravel > 48) {
      // 2-3 days
      refundPercentage = 85;
      reason = '48-72 hours before departure';
    } else if (hoursBeforeTravel > 24) {
      // 1-2 days
      refundPercentage = 75;
      reason = '24-48 hours before departure';
    } else if (hoursBeforeTravel > 12) {
      // 12-24 hours
      refundPercentage = 50;
      reason = '12-24 hours before departure';
    } else if (hoursBeforeTravel > 6) {
      // 6-12 hours
      refundPercentage = 25;
      reason = '6-12 hours before departure';
    } else {
      refundPercentage = 0;
      reason = 'Less than 6 hours before departure - No refund';
    }

    const refundAmount = Math.round((booking.amount * refundPercentage) / 100);
    const cancellationCharge = booking.amount - refundAmount;
    const timeToTravel = `${daysBeforeTravel}d ${Math.floor(hoursBeforeTravel % 24)}h`;

    return {
      bookingId: booking.id,
      originalAmount: booking.amount,
      refundPercentage,
      refundAmount,
      cancellationCharge,
      reason,
      timeToTravel,
      eligible: refundPercentage > 0
    };
  }

  /**
   * Process cancellation and generate refund
   */
  public async processRefund(
    bookingId: number,
    paymentMethod: 'card' | 'wallet' | 'upi'
  ): Promise<{
    success: boolean;
    refundId: string;
    amount: number;
    estimatedTime: string;
    status: string;
  }> {
    // Generate refund ID
    const refundId = `REF${Date.now()}`;

    // Estimate refund time based on payment method
    let estimatedTime = '';
    switch (paymentMethod) {
      case 'card':
        estimatedTime = '3-5 business days';
        break;
      case 'wallet':
        estimatedTime = 'Instant';
        break;
      case 'upi':
        estimatedTime = '1-2 hours';
        break;
    }

    // Here you would call your API to process the refund
    // await this.apiService.processRefund(bookingId, refundId);

    return {
      success: true,
      refundId,
      amount: 0, // Would be calculated from booking
      estimatedTime,
      status: 'initiated'
    };
  }

  /**
   * Check if booking can be cancelled
   */
  public canCancel(booking: Booking): boolean {
    if (booking.status !== 'confirmed') return false;

    const now = new Date();
    const hoursBeforeTravel = this.getHoursDifference(now, booking.travelTime);

    // Can cancel up to 30 minutes before departure
    return hoursBeforeTravel > 0.5;
  }

  /**
   * Get cancellation policy details
   */
  public getCancellationPolicy(): {
    title: string;
    policy: Array<{
      timeframe: string;
      refundPercentage: number;
      description: string;
    }>;
  } {
    return {
      title: 'BusGo Cancellation Policy',
      policy: [
        {
          timeframe: 'More than 72 hours',
          refundPercentage: 95,
          description:
            'Get 95% refund with minimal cancellation charge'
        },
        {
          timeframe: '48-72 hours',
          refundPercentage: 85,
          description: 'Get 85% refund'
        },
        {
          timeframe: '24-48 hours',
          refundPercentage: 75,
          description: 'Get 75% refund'
        },
        {
          timeframe: '12-24 hours',
          refundPercentage: 50,
          description: 'Get 50% refund'
        },
        {
          timeframe: '6-12 hours',
          refundPercentage: 25,
          description: 'Get 25% refund'
        },
        {
          timeframe: 'Less than 6 hours',
          refundPercentage: 0,
          description: 'No refund available'
        }
      ]
    };
  }

  /**
   * Generate cancellation receipt
   */
  public generateCancellationReceipt(
    booking: Booking,
    refund: RefundCalculation
  ): string {
    return `
CANCELLATION RECEIPT
=====================
Booking ID: ${booking.pnr}
Original Amount: ₹${booking.amount}
Refund Percentage: ${refund.refundPercentage}%
Refund Amount: ₹${refund.refundAmount}
Cancellation Charge: ₹${refund.cancellationCharge}
Reason: ${refund.reason}

Refund will be credited to the original payment method.
Transaction ID: ${`TXN${Date.now()}`}
Cancellation Date: ${new Date().toLocaleString()}
`;
  }

  /**
   * Calculate time difference in hours
   */
  private getHoursDifference(from: Date, to: Date): number {
    const millisecondsPerHour = 60 * 60 * 1000;
    return (to.getTime() - from.getTime()) / millisecondsPerHour;
  }
}

export const cancellationService = new CancellationService();
