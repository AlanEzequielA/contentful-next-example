import { AppError, ErrorCode } from './AppError';
import { isDevelopment } from '../../config/env';

interface ErrorLog {
  timestamp: Date;
  error: AppError | Error;
  context?: Record<string, unknown>;
  userAgent?: string;
  url?: string;
}

class ErrorLogger {
  private errors: ErrorLog[] = [];
  private maxErrors = 100; // Keep last 100 errors in memory

  /**
   * Log an error with context
   */
  log(error: unknown, context?: Record<string, unknown>): void {
    const appError = error instanceof AppError 
      ? error 
      : new AppError(ErrorCode.UNKNOWN_ERROR, String(error), error);

    const errorLog: ErrorLog = {
      timestamp: new Date(),
      error: appError,
      context,
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
    };

    // Store in memory
    this.errors.push(errorLog);
    if (this.errors.length > this.maxErrors) {
      this.errors.shift();
    }

    // Log to console in development
    if (isDevelopment()) {
      console.group('🔴 Error Logged');
      console.error('Error:', appError);
      console.log('Code:', appError.code);
      console.log('User Message:', appError.getUserMessage());
      if (context) {
        console.log('Context:', context);
      }
      if (appError.originalError) {
        console.log('Original Error:', appError.originalError);
      }
      console.groupEnd();
    }

    // In production, you would send to error tracking service like Sentry
    if (!isDevelopment() && appError.shouldReport()) {
      this.reportToService(errorLog);
    }
  }

  /**
   * Report error to external service (placeholder)
   */
  private reportToService(errorLog: ErrorLog): void {
    // TODO: Integrate with Sentry, LogRocket, or similar service
    // Example:
    // Sentry.captureException(errorLog.error, {
    //   contexts: { custom: errorLog.context },
    //   tags: { code: errorLog.error.code },
    // });
    
    // For now, just log in production
    console.error('Error reported:', errorLog);
  }

  /**
   * Get recent errors (useful for debugging)
   */
  getRecentErrors(count = 10): ErrorLog[] {
    return this.errors.slice(-count);
  }

  /**
   * Clear error history
   */
  clear(): void {
    this.errors = [];
  }
}

// Singleton instance
export const errorLogger = new ErrorLogger();

/**
 * Helper function to log errors easily
 */
export function logError(error: unknown, context?: Record<string, unknown>): void {
  errorLogger.log(error, context);
}
