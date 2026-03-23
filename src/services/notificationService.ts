/**
 * Notification Service
 * Handles multi-channel notifications: Email, SMS, Push, and In-App
 */

interface Notification {
  id?: string;
  userId: number;
  type: 'booking' | 'reminder' | 'cancellation' | 'refund' | 'tracking' | 'offer';
  title: string;
  message: string;
  channels: ('email' | 'sms' | 'push' | 'inapp')[];
  metadata?: Record<string, any>;
  read?: boolean;
  createdAt?: Date;
}

interface NotificationPreferences {
  userId: number;
  emailNotifications: boolean;
  smsNotifications: boolean;
  pushNotifications: boolean;
  quietHours: {
    enabled: boolean;
    startTime: string; // HH:MM
    endTime: string; // HH:MM
  };
}

class NotificationService {
  /**
   * Send multi-channel notification
   */
  public async send(notification: Notification): Promise<void> {
    const prefs = await this.getUserPreferences(notification.userId);

    // Check if within quiet hours
    if (prefs.quietHours.enabled && this.isInQuietHours(prefs.quietHours)) {
      // Filter out interruptive channels
      notification.channels = notification.channels.filter(ch => ch === 'inapp');
    }

    // Send through active channels
    const promises = [];

    if (notification.channels.includes('email') && prefs.emailNotifications) {
      promises.push(this.sendEmail(notification));
    }

    if (notification.channels.includes('sms') && prefs.smsNotifications) {
      promises.push(this.sendSMS(notification));
    }

    if (notification.channels.includes('push') && prefs.pushNotifications) {
      promises.push(this.sendPushNotification(notification));
    }

    if (notification.channels.includes('inapp')) {
      promises.push(this.saveInAppNotification(notification));
    }

    await Promise.all(promises);
  }

  /**
   * Send email notification
   */
  private async sendEmail(notification: Notification): Promise<void> {
    console.log(`📧 Email sent to user ${notification.userId}`);
    console.log(`Subject: ${notification.title}`);
    console.log(`Body: ${notification.message}`);

    // Implementation would call your email service (SendGrid, AWS SES, etc.)
    // await emailService.send({
    //   to: user.email,
    //   subject: notification.title,
    //   body: notification.message
    // });
  }

  /**
   * Send SMS notification
   */
  private async sendSMS(notification: Notification): Promise<void> {
    console.log(`📱 SMS sent to user ${notification.userId}`);
    console.log(`Message: ${notification.message}`);

    // Implementation would call your SMS service (Twilio, AWS SNS, etc.)
    // await smsService.send({
    //   to: user.phone,
    //   message: `${notification.title}: ${notification.message}`
    // });
  }

  /**
   * Send push notification
   */
  private async sendPushNotification(notification: Notification): Promise<void> {
    console.log(`🔔 Push notification sent to user ${notification.userId}`);
    console.log(`Title: ${notification.title}`);

    // Implementation would call your push service
    // await pushService.send({
    //   userId: notification.userId,
    //   title: notification.title,
    //   body: notification.message,
    //   data: notification.metadata
    // });
  }

  /**
   * Save in-app notification
   */
  private async saveInAppNotification(notification: Notification): Promise<void> {
    const id = `notif_${Date.now()}`;
    const inAppNotif = {
      ...notification,
      id,
      read: false,
      createdAt: new Date()
    };

    // Save to database or local storage
    console.log(`💬 In-app notification saved:`, inAppNotif);

    // Implementation would save to database
    // await db.inAppNotifications.insert(inAppNotif);
  }

  /**
   * Get notification templates
   */
  public getTemplates() {
    return {
      booking: {
        title: 'Booking Confirmed!',
        subject: 'Your bus ticket is booked - {pnr}',
        template: `
Your booking is confirmed!
PNR: {pnr}
Bus: {busName}
Departure: {departureTime}
From: {source}
To: {destination}
Seats: {seats}
Total: ₹{amount}
        `
      },
      reminder: {
        title: 'Reminder: Your trip is coming up!',
        subject: 'Trip reminder - {pnr}',
        template: `
Your bus trip is tomorrow!
PNR: {pnr}
Departure: {departureTime}
Location: {pickupLocation}
Reach 15 minutes early!
        `
      },
      cancellation: {
        title: 'Booking Cancelled',
        subject: 'Your booking has been cancelled - {pnr}',
        template: `
Your booking has been cancelled successfully.
PNR: {pnr}
Refund Amount: ₹{refundAmount}
Refund will be credited within 3-5 business days.
Cancellation ID: {cancellationId}
        `
      },
      refund: {
        title: 'Refund Processed',
        subject: 'Your refund has been processed',
        template: `
Your refund has been processed!
Amount: ₹{amount}
Refund ID: {refundId}
Check your bank account within {timeframe}
        `
      },
      tracking: {
        title: 'Your bus is on the way',
        subject: 'Bus tracking update',
        template: `
Your bus is {minutesAway} minutes away!
Current Location: {location}
Current Speed: {speed} km/h
ETA: {eta}
        `
      },
      offer: {
        title: 'Special Offer for You!',
        subject: 'Exclusive offer - Save {discount}%!',
        template: `
We have a special offer for you!
Route: {source} to {destination}
Discount: {discount}%
Valid until: {expiryDate}
Book now to avail this offer!
        `
      }
    };
  }

  /**
   * Get user notification preferences
   */
  private async getUserPreferences(userId: number): Promise<NotificationPreferences> {
    // Default preferences
    return {
      userId,
      emailNotifications: true,
      smsNotifications: true,
      pushNotifications: true,
      quietHours: {
        enabled: true,
        startTime: '22:00',
        endTime: '08:00'
      }
    };
  }

  /**
   * Check if current time is within quiet hours
   */
  private isInQuietHours(quietHours: {
    enabled: boolean;
    startTime: string;
    endTime: string;
  }): boolean {
    if (!quietHours.enabled) return false;

    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;

    const [startHour, startMin] = quietHours.startTime.split(':').map(Number);
    const [endHour, endMin] = quietHours.endTime.split(':').map(Number);
    const [currentHour, currentMin] = currentTime.split(':').map(Number);

    const startTotalMin = startHour * 60 + startMin;
    const endTotalMin = endHour * 60 + endMin;
    const currentTotalMin = currentHour * 60 + currentMin;

    // Handle case where quiet hours span midnight
    if (startTotalMin > endTotalMin) {
      return currentTotalMin >= startTotalMin || currentTotalMin < endTotalMin;
    }

    return currentTotalMin >= startTotalMin && currentTotalMin < endTotalMin;
  }

  /**
   * Schedule trip reminders
   */
  public async scheduleReminders(userId: number, tripDate: Date): Promise<void> {
    // Schedule 24-hour before reminder
    const oneDayBefore = new Date(tripDate.getTime() - 24 * 60 * 60 * 1000);
    console.log(`📅 Reminder scheduled for ${oneDayBefore.toLocaleString()}`);

    // Schedule 2-hour before reminder
    const twoHoursBefore = new Date(tripDate.getTime() - 2 * 60 * 60 * 1000);
    console.log(`📅 Reminder scheduled for ${twoHoursBefore.toLocaleString()}`);
  }
}

export const notificationService = new NotificationService();
