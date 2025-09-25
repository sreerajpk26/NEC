const Joi = require('joi');
const { ValidationError } = require('../utils/errors');
const logger = require('../utils/logger');

/**
 * Validation middleware factory
 */
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value,
      }));

      logger.logSecurityEvent('VALIDATION_ERROR', {
        ip: req.ip,
        url: req.originalUrl,
        method: req.method,
        errors,
        userAgent: req.get('User-Agent'),
      });

      return next(new ValidationError('Validation failed', errors));
    }

    // Replace the original property with the validated and sanitized value
    req[property] = value;
    next();
  };
};

/**
 * Validate request body
 */
const validateBody = (schema) => validate(schema, 'body');

/**
 * Validate request query parameters
 */
const validateQuery = (schema) => validate(schema, 'query');

/**
 * Validate request parameters
 */
const validateParams = (schema) => validate(schema, 'params');

/**
 * Validate request headers
 */
const validateHeaders = (schema) => validate(schema, 'headers');

/**
 * Custom validation for file uploads
 */
const validateFile = (options = {}) => {
  const {
    maxSize = 5 * 1024 * 1024, // 5MB
    allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    required = false,
  } = options;

  return (req, res, next) => {
    const file = req.file;

    if (required && !file) {
      return next(new ValidationError('File is required', [{
        field: 'file',
        message: 'File is required',
      }]));
    }

    if (file) {
      // Check file size
      if (file.size > maxSize) {
        return next(new ValidationError('File too large', [{
          field: 'file',
          message: `File size cannot exceed ${Math.round(maxSize / 1024 / 1024)}MB`,
        }]));
      }

      // Check file type
      if (!allowedTypes.includes(file.mimetype)) {
        return next(new ValidationError('Invalid file type', [{
          field: 'file',
          message: `File type must be one of: ${allowedTypes.join(', ')}`,
        }]));
      }

      // Check file extension
      const allowedExtensions = allowedTypes.map(type => 
        type.split('/')[1] === 'jpeg' ? '.jpg' : `.${type.split('/')[1]}`
      );
      const fileExtension = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));
      
      if (!allowedExtensions.includes(fileExtension)) {
        return next(new ValidationError('Invalid file extension', [{
          field: 'file',
          message: `File extension must be one of: ${allowedExtensions.join(', ')}`,
        }]));
      }
    }

    next();
  };
};

/**
 * Validate pagination parameters
 */
const validatePagination = (req, res, next) => {
  const { page = 1, limit = 10 } = req.query;
  
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  
  if (isNaN(pageNum) || pageNum < 1) {
    return next(new ValidationError('Invalid page number', [{
      field: 'page',
      message: 'Page must be a positive integer',
    }]));
  }
  
  if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
    return next(new ValidationError('Invalid limit', [{
      field: 'limit',
      message: 'Limit must be between 1 and 100',
    }]));
  }
  
  req.query.page = pageNum;
  req.query.limit = limitNum;
  
  next();
};

/**
 * Validate sort parameters
 */
const validateSort = (allowedFields = []) => {
  return (req, res, next) => {
    const { sort, order = 'desc' } = req.query;
    
    if (sort && !allowedFields.includes(sort)) {
      return next(new ValidationError('Invalid sort field', [{
        field: 'sort',
        message: `Sort field must be one of: ${allowedFields.join(', ')}`,
      }]));
    }
    
    if (order && !['asc', 'desc'].includes(order.toLowerCase())) {
      return next(new ValidationError('Invalid sort order', [{
        field: 'order',
        message: 'Sort order must be either asc or desc',
      }]));
    }
    
    req.query.sort = sort || 'createdAt';
    req.query.order = order.toLowerCase();
    
    next();
  };
};

/**
 * Validate MongoDB ObjectId
 */
const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    const objectIdRegex = /^[0-9a-fA-F]{24}$/;
    
    if (!objectIdRegex.test(id)) {
      return next(new ValidationError('Invalid ID format', [{
        field: paramName,
        message: 'Invalid ID format',
      }]));
    }
    
    next();
  };
};

/**
 * Validate email format
 */
const validateEmail = (fieldName = 'email') => {
  return (req, res, next) => {
    const email = req.body[fieldName];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (email && !emailRegex.test(email)) {
      return next(new ValidationError('Invalid email format', [{
        field: fieldName,
        message: 'Please provide a valid email address',
      }]));
    }
    
    next();
  };
};

/**
 * Validate password strength
 */
const validatePassword = (fieldName = 'password') => {
  return (req, res, next) => {
    const password = req.body[fieldName];
    
    if (password) {
      const errors = [];
      
      if (password.length < 8) {
        errors.push({
          field: fieldName,
          message: 'Password must be at least 8 characters long',
        });
      }
      
      if (!/[a-z]/.test(password)) {
        errors.push({
          field: fieldName,
          message: 'Password must contain at least one lowercase letter',
        });
      }
      
      if (!/[A-Z]/.test(password)) {
        errors.push({
          field: fieldName,
          message: 'Password must contain at least one uppercase letter',
        });
      }
      
      if (!/\d/.test(password)) {
        errors.push({
          field: fieldName,
          message: 'Password must contain at least one number',
        });
      }
      
      if (!/[@$!%*?&]/.test(password)) {
        errors.push({
          field: fieldName,
          message: 'Password must contain at least one special character',
        });
      }
      
      if (errors.length > 0) {
        return next(new ValidationError('Password does not meet requirements', errors));
      }
    }
    
    next();
  };
};

module.exports = {
  validate,
  validateBody,
  validateQuery,
  validateParams,
  validateHeaders,
  validateFile,
  validatePagination,
  validateSort,
  validateObjectId,
  validateEmail,
  validatePassword,
};
