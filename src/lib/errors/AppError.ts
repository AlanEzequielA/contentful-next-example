/**
 * Custom error classes for better error handling
 */

export enum ErrorCode {
  // Network errors
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT = 'TIMEOUT',
  
  // API errors
  API_ERROR = 'API_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  UNAUTHORIZED = 'UNAUTHORIZED',
  
  // Data errors
  INVALID_DATA = 'INVALID_DATA',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  
  // Cart errors
  CART_ERROR = 'CART_ERROR',
  ITEM_NOT_FOUND = 'ITEM_NOT_FOUND',
  INVALID_QUANTITY = 'INVALID_QUANTITY',
  
  // External service errors
  CONTENTFUL_ERROR = 'CONTENTFUL_ERROR',
  ALGOLIA_ERROR = 'ALGOLIA_ERROR',
  
  // Generic
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public originalError?: unknown,
    public userMessage?: string
  ) {
    super(message);
    this.name = 'AppError';
    
    // Maintains proper stack trace for where our error was thrown
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }

  /**
   * Get a user-friendly message for this error
   */
  getUserMessage(): string {
    if (this.userMessage) {
      return this.userMessage;
    }

    // Default user messages based on error code
    switch (this.code) {
      case ErrorCode.NETWORK_ERROR:
        return 'No se pudo conectar con el servidor. Por favor verifica tu conexión.';
      case ErrorCode.NOT_FOUND:
        return 'El recurso solicitado no fue encontrado.';
      case ErrorCode.CART_ERROR:
        return 'Ocurrió un error al procesar tu carrito.';
      case ErrorCode.INVALID_QUANTITY:
        return 'La cantidad especificada no es válida.';
      case ErrorCode.CONTENTFUL_ERROR:
        return 'Error al cargar el contenido. Por favor intenta de nuevo.';
      case ErrorCode.ALGOLIA_ERROR:
        return 'Error al buscar products. Por favor intenta de nuevo.';
      default:
        return 'Ocurrió un error inesperado. Por favor intenta de nuevo.';
    }
  }

  /**
   * Check if the error should be reported to error tracking service
   */
  shouldReport(): boolean {
    // Don't report expected errors like NOT_FOUND
    return ![ErrorCode.NOT_FOUND, ErrorCode.VALIDATION_ERROR].includes(this.code);
  }
}

/**
 * Helper function to create an AppError from any error
 */
export function normalizeError(error: unknown, defaultCode = ErrorCode.UNKNOWN_ERROR): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof Error) {
    return new AppError(defaultCode, error.message, error);
  }

  return new AppError(defaultCode, String(error), error);
}

/**
 * Helper to handle async operations with error normalization
 */
export async function tryCatch<T>(
  fn: () => Promise<T>,
  errorCode: ErrorCode,
  userMessage?: string
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    throw new AppError(errorCode, 'Operation failed', error, userMessage);
  }
}
