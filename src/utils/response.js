/**
 * Standardized response utility for consistent API responses
 */

class ApiResponse {
  constructor(success, message, data = null, errors = null, meta = null) {
    this.success = success;
    this.message = message;
    this.data = data;
    this.errors = errors;
    this.meta = meta;
    this.timestamp = new Date().toISOString();
  }

  toJSON() {
    const response = {
      success: this.success,
      message: this.message,
      timestamp: this.timestamp,
    };

    if (this.data !== null) {
      response.data = this.data;
    }

    if (this.errors !== null) {
      response.errors = this.errors;
    }

    if (this.meta !== null) {
      response.meta = this.meta;
    }

    return response;
  }
}

class ResponseHandler {
  /**
   * Send success response
   */
  static success(res, message = 'Success', data = null, meta = null, statusCode = 200) {
    const response = new ApiResponse(true, message, data, null, meta);
    return res.status(statusCode).json(response.toJSON());
  }

  /**
   * Send error response
   */
  static error(res, message = 'Error', errors = null, statusCode = 500) {
    const response = new ApiResponse(false, message, null, errors);
    return res.status(statusCode).json(response.toJSON());
  }

  /**
   * Send validation error response
   */
  static validationError(res, errors, message = 'Validation failed') {
    const response = new ApiResponse(false, message, null, errors);
    return res.status(400).json(response.toJSON());
  }

  /**
   * Send unauthorized response
   */
  static unauthorized(res, message = 'Unauthorized') {
    const response = new ApiResponse(false, message);
    return res.status(401).json(response.toJSON());
  }

  /**
   * Send forbidden response
   */
  static forbidden(res, message = 'Forbidden') {
    const response = new ApiResponse(false, message);
    return res.status(403).json(response.toJSON());
  }

  /**
   * Send not found response
   */
  static notFound(res, message = 'Resource not found') {
    const response = new ApiResponse(false, message);
    return res.status(404).json(response.toJSON());
  }

  /**
   * Send conflict response
   */
  static conflict(res, message = 'Conflict', data = null) {
    const response = new ApiResponse(false, message, data);
    return res.status(409).json(response.toJSON());
  }

  /**
   * Send too many requests response
   */
  static tooManyRequests(res, message = 'Too many requests') {
    const response = new ApiResponse(false, message);
    return res.status(429).json(response.toJSON());
  }

  /**
   * Send created response
   */
  static created(res, message = 'Resource created successfully', data = null) {
    const response = new ApiResponse(true, message, data);
    return res.status(201).json(response.toJSON());
  }

  /**
   * Send no content response
   */
  static noContent(res) {
    return res.status(204).send();
  }

  /**
   * Send paginated response
   */
  static paginated(res, message = 'Success', data = [], pagination = {}, statusCode = 200) {
    const meta = {
      pagination: {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: pagination.total || 0,
        pages: Math.ceil((pagination.total || 0) / (pagination.limit || 10)),
        hasNext: pagination.hasNext || false,
        hasPrev: pagination.hasPrev || false,
      }
    };

    const response = new ApiResponse(true, message, data, null, meta);
    return res.status(statusCode).json(response.toJSON());
  }

  /**
   * Send server error response
   */
  static serverError(res, message = 'Internal server error', error = null) {
    const response = new ApiResponse(false, message);
    
    // Log the error for debugging
    if (error) {
      console.error('Server Error:', error);
    }
    
    return res.status(500).json(response.toJSON());
  }
}

module.exports = ResponseHandler;
