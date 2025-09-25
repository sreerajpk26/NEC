/**
 * Custom error classes for better error handling
 */

class AppError extends Error {
  constructor(message, statusCode, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';

    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message, errors = []) {
    super(message, 400);
    this.errors = errors;
  }
}

class AuthenticationError extends AppError {
  constructor(message = 'Authentication failed') {
    super(message, 401);
  }
}

class AuthorizationError extends AppError {
  constructor(message = 'Access denied') {
    super(message, 403);
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404);
  }
}

class ConflictError extends AppError {
  constructor(message = 'Resource already exists') {
    super(message, 409);
  }
}

class RateLimitError extends AppError {
  constructor(message = 'Too many requests') {
    super(message, 429);
  }
}

class DatabaseError extends AppError {
  constructor(message = 'Database operation failed') {
    super(message, 500);
  }
}

class EmailError extends AppError {
  constructor(message = 'Email sending failed') {
    super(message, 500);
  }
}

class FileUploadError extends AppError {
  constructor(message = 'File upload failed') {
    super(message, 400);
  }
}

/**
 * Error handling utilities
 */
class ErrorHandler {
  /**
   * Handle different types of errors
   */
  static handleError(error, req, res, next) {
    let err = { ...error };
    err.message = error.message;

    // Log error
    console.error('Error:', error);

    // Mongoose bad ObjectId
    if (error.name === 'CastError') {
      const message = 'Resource not found';
      err = new NotFoundError(message);
    }

    // Mongoose duplicate key
    if (error.code === 11000) {
      const value = error.errmsg.match(/(["'])(\\?.)*?\1/)[0];
      const message = `Duplicate field value: ${value}. Please use another value!`;
      err = new ConflictError(message);
    }

    // Mongoose validation error
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(val => ({
        field: val.path,
        message: val.message
      }));
      const message = 'Validation failed';
      err = new ValidationError(message, errors);
    }

    // JWT errors
    if (error.name === 'JsonWebTokenError') {
      const message = 'Invalid token. Please log in again!';
      err = new AuthenticationError(message);
    }

    if (error.name === 'TokenExpiredError') {
      const message = 'Your token has expired! Please log in again.';
      err = new AuthenticationError(message);
    }

    // Send error response
    this.sendErrorResponse(err, req, res);
  }

  /**
   * Send error response
   */
  static sendErrorResponse(err, req, res) {
    // Operational, trusted error: send message to client
    if (err.isOperational) {
      const response = {
        success: false,
        message: err.message,
        timestamp: new Date().toISOString(),
      };

      if (err.errors) {
        response.errors = err.errors;
      }

      res.status(err.statusCode).json(response);
    } else {
      // Programming or other unknown error: don't leak error details
      console.error('ERROR 💥', err);

      res.status(500).json({
        success: false,
        message: 'Something went wrong!',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Handle unhandled promise rejections
   */
  static handleUnhandledRejection() {
    process.on('unhandledRejection', (err, promise) => {
      console.log('Unhandled Promise Rejection at:', promise, 'reason:', err);
      // Close server & exit process
      process.exit(1);
    });
  }

  /**
   * Handle uncaught exceptions
   */
  static handleUncaughtException() {
    process.on('uncaughtException', (err) => {
      console.log('Uncaught Exception! Shutting down...');
      console.log(err.name, err.message);
      process.exit(1);
    });
  }

  /**
   * Async error wrapper
   */
  static catchAsync(fn) {
    return (req, res, next) => {
      fn(req, res, next).catch(next);
    };
  }
}

module.exports = {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  RateLimitError,
  DatabaseError,
  EmailError,
  FileUploadError,
  ErrorHandler
};
