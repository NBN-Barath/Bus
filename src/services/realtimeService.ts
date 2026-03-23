/**
 * Real-time Seat Locking Service
 * Uses Supabase for real-time seat lock synchronization
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY || 'your-anonkey';
const LOCK_DURATION = 5 * 60 * 1000; // 5 minutes

interface SeatLock {
  id: number;
  schedule_id: number;
  seat_id: string;
  user_id: number;
  lock_expires_at: string;
  status: 'active' | 'released';
}

class RealtimeService {
  private supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
  private subscriptions: Map<string, any> = new Map();

  /**
   * Subscribe to seat lock changes for a specific schedule
   */
  public subscribeToSeatLocks(
    scheduleId: number,
    onUpdate: (lock: SeatLock) => void
  ): () => void {
    const channel = this.supabase
      .channel(`seat_locks_${scheduleId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'seat_locks',
          filter: `schedule_id=eq.${scheduleId}`
        },
        (payload) => onUpdate(payload.new as SeatLock)
      )
      .subscribe();

    this.subscriptions.set(`seat_locks_${scheduleId}`, channel);

    // Return unsubscribe function
    return () => {
      this.supabase.removeChannel(channel);
      this.subscriptions.delete(`seat_locks_${scheduleId}`);
    };
  }

  /**
   * Lock a seat for booking
   */
  public async lockSeat(
    scheduleId: number,
    seatId: string,
    userId: number
  ): Promise<SeatLock> {
    const lockExpiresAt = new Date(Date.now() + LOCK_DURATION).toISOString();

    const { data, error } = await this.supabase
      .from('seat_locks')
      .insert([
        {
          schedule_id: scheduleId,
          seat_id: seatId,
          user_id: userId,
          lock_expires_at: lockExpiresAt,
          status: 'active'
        }
      ])
      .select()
      .single();

    if (error) throw new Error(`Failed to lock seat: ${error.message}`);
    return data as SeatLock;
  }

  /**
   * Release a seat lock
   */
  public async releaseSeat(lockId: number): Promise<void> {
    const { error } = await this.supabase
      .from('seat_locks')
      .update({ status: 'released' })
      .eq('id', lockId);

    if (error) throw new Error(`Failed to release seat: ${error.message}`);
  }

  /**
   * Get all active locks for a schedule
   */
  public async getActiveLocks(scheduleId: number): Promise<SeatLock[]> {
    const now = new Date().toISOString();

    const { data, error } = await this.supabase
      .from('seat_locks')
      .select('*')
      .eq('schedule_id', scheduleId)
      .eq('status', 'active')
      .gt('lock_expires_at', now);

    if (error) throw new Error(`Failed to fetch locks: ${error.message}`);
    return data as SeatLock[];
  }

  /**
   * Check if a seat is locked
   */
  public async isSeatLocked(scheduleId: number, seatId: string): Promise<boolean> {
    const locks = await this.getActiveLocks(scheduleId);
    return locks.some(lock => lock.seat_id === seatId);
  }

  /**
   * Clean up expired locks (call periodically)
   */
  public async cleanupExpiredLocks(): Promise<void> {
    const now = new Date().toISOString();

    const { error } = await this.supabase
      .from('seat_locks')
      .update({ status: 'released' })
      .eq('status', 'active')
      .lt('lock_expires_at', now);

    if (error) throw new Error(`Failed to cleanup locks: ${error.message}`);
  }

  /**
   * Get locked seat IDs for a schedule
   */
  public async getLockedSeatIds(scheduleId: number): Promise<string[]> {
    const locks = await this.getActiveLocks(scheduleId);
    return locks.map(lock => lock.seat_id);
  }
}

export const realtimeService = new RealtimeService();
