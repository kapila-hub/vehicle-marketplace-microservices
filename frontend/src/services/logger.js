/**
 * Frontend Logger Service
 * Provides structured logging for frontend application
 * Matches backend Serilog format for consistency
 */

const LogLevels = {
  DEBUG: 'DEBUG',
  INFO: 'INFO',
  WARNING: 'WARNING',
  ERROR: 'ERROR',
  FATAL: 'FATAL',
};

class Logger {
  constructor(sourceContext = 'App') {
    this.sourceContext = sourceContext;
    this.isDevelopment = process.env.NODE_ENV === 'development';
  }

  /**
   * Format log message similar to backend Serilog format
   */
  formatLog(level, message, data = {}) {
    const timestamp = new Date().toISOString();
    const correlationId = sessionStorage.getItem('X-Correlation-ID') || 'N/A';
    
    return {
      timestamp,
      level,
      sourceContext: this.sourceContext,
      correlationId,
      message,
      ...data,
    };
  }

  /**
   * Output log to console
   */
  output(log) {
    const formatted = `[${log.timestamp}] [${log.level}] [${log.sourceContext}] [CorrelationId: ${log.correlationId}] ${log.message}`;
    
    switch (log.level) {
      case LogLevels.DEBUG:
        if (this.isDevelopment) console.debug(formatted, log);
        break;
      case LogLevels.INFO:
        console.info(formatted, log);
        break;
      case LogLevels.WARNING:
        console.warn(formatted, log);
        break;
      case LogLevels.ERROR:
        console.error(formatted, log);
        break;
      case LogLevels.FATAL:
        console.error(formatted, log);
        break;
      default:
        console.log(formatted, log);
    }
  }

  /**
   * Optional: Send error logs to backend
   */
  async logToBackend(log) {
    if (log.level === LogLevels.ERROR || log.level === LogLevels.FATAL) {
      try {
        await fetch('/api/logs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(log),
        }).catch(() => {
          // Silently fail - don't block app if logging backend is down
        });
      } catch (err) {
        // Ignore logging errors
      }
    }
  }

  debug(message, data) {
    const log = this.formatLog(LogLevels.DEBUG, message, data);
    this.output(log);
  }

  info(message, data) {
    const log = this.formatLog(LogLevels.INFO, message, data);
    this.output(log);
    this.logToBackend(log);
  }

  warning(message, data) {
    const log = this.formatLog(LogLevels.WARNING, message, data);
    this.output(log);
    this.logToBackend(log);
  }

  error(message, error, data) {
    const log = this.formatLog(LogLevels.ERROR, message, {
      exception: error?.message || error?.toString(),
      stack: error?.stack,
      ...data,
    });
    this.output(log);
    this.logToBackend(log);
  }

  fatal(message, error, data) {
    const log = this.formatLog(LogLevels.FATAL, message, {
      exception: error?.message || error?.toString(),
      stack: error?.stack,
      ...data,
    });
    this.output(log);
    this.logToBackend(log);
  }
}

// Create singleton loggers for common use cases
export const createLogger = (sourceContext) => new Logger(sourceContext);
export const appLogger = new Logger('App');
export const apiLogger = new Logger('ApiClient');
export const authLogger = new Logger('AuthService');
export const uiLogger = new Logger('UI');

export default Logger;
