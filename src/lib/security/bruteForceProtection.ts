/**
 * Greenwave Enterprise - Brute Force Protection Subsystem
 * Monitors failed authentication attempts and temporarily locks out
 * aggressive IP addresses or targeted accounts.
 */

interface AttemptRecord {
  count: number;
  firstAttempt: number;
  lastAttempt: number;
  lockedUntil: number | null;
}

class BruteForceProtector {
  private attempts: Map<string, AttemptRecord> = new Map();
  private readonly MAX_ATTEMPTS = 5;
  private readonly LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
  private readonly ATTEMPT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes sliding window

  /**
   * Checks whether the identifier (IP or email) is currently locked out.
   */
  public isLockedOut(identifier: string): { locked: boolean; remainingSeconds: number } {
    const key = identifier.toLowerCase().trim();
    const record = this.attempts.get(key);
    if (!record) return { locked: false, remainingSeconds: 0 };

    const now = Date.now();

    // Check if under active lockout
    if (record.lockedUntil && record.lockedUntil > now) {
      const remainingSeconds = Math.ceil((record.lockedUntil - now) / 1000);
      return { locked: true, remainingSeconds };
    }

    // Lockout expired, clear lock
    if (record.lockedUntil && record.lockedUntil <= now) {
      this.attempts.delete(key);
      return { locked: false, remainingSeconds: 0 };
    }

    // Check if attempt window expired
    if (now - record.firstAttempt > this.ATTEMPT_WINDOW_MS) {
      this.attempts.delete(key);
      return { locked: false, remainingSeconds: 0 };
    }

    return { locked: false, remainingSeconds: 0 };
  }

  /**
   * Records a failed authentication attempt.
   * Returns true if this attempt triggered a new lockout.
   */
  public recordFailedAttempt(identifier: string): { locked: boolean; remainingSeconds: number; attemptsRemaining: number } {
    const key = identifier.toLowerCase().trim();
    const now = Date.now();
    let record = this.attempts.get(key);

    if (!record || now - record.firstAttempt > this.ATTEMPT_WINDOW_MS) {
      record = {
        count: 1,
        firstAttempt: now,
        lastAttempt: now,
        lockedUntil: null,
      };
      this.attempts.set(key, record);
      return { locked: false, remainingSeconds: 0, attemptsRemaining: this.MAX_ATTEMPTS - 1 };
    }

    record.count++;
    record.lastAttempt = now;

    if (record.count >= this.MAX_ATTEMPTS) {
      record.lockedUntil = now + this.LOCKOUT_DURATION_MS;
      const remainingSeconds = Math.ceil(this.LOCKOUT_DURATION_MS / 1000);
      return { locked: true, remainingSeconds, attemptsRemaining: 0 };
    }

    return {
      locked: false,
      remainingSeconds: 0,
      attemptsRemaining: Math.max(0, this.MAX_ATTEMPTS - record.count),
    };
  }

  /**
   * Resets failed attempt counter upon successful authentication.
   */
  public recordSuccessfulAttempt(identifier: string): void {
    const key = identifier.toLowerCase().trim();
    this.attempts.delete(key);
  }
}

export const bruteForceProtector = new BruteForceProtector();
