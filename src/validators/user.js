const Joi = require('joi');
const { VALIDATION } = require('../constants');

/**
 * User validation schemas
 */

// Update profile validation
const updateProfileSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(50)
    .pattern(VALIDATION.NAME_REGEX)
    .optional()
    .messages({
      'string.min': 'Name must be at least 2 characters long',
      'string.max': 'Name cannot exceed 50 characters',
      'string.pattern.base': 'Name can only contain letters, spaces, hyphens, and apostrophes',
    }),

  email: Joi.string()
    .email()
    .lowercase()
    .trim()
    .optional()
    .messages({
      'string.email': 'Please provide a valid email address',
    }),

  phone: Joi.string()
    .pattern(VALIDATION.PHONE_REGEX)
    .optional()
    .messages({
      'string.pattern.base': 'Please provide a valid phone number',
    }),

  bio: Joi.string()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Bio cannot exceed 500 characters',
    }),

  dateOfBirth: Joi.date()
    .max('now')
    .optional()
    .messages({
      'date.max': 'Date of birth cannot be in the future',
    }),

  location: Joi.string()
    .max(100)
    .optional()
    .messages({
      'string.max': 'Location cannot exceed 100 characters',
    }),
});

// Query parameters validation
const querySchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .messages({
      'number.base': 'Page must be a number',
      'number.integer': 'Page must be an integer',
      'number.min': 'Page must be at least 1',
    }),

  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(10)
    .messages({
      'number.base': 'Limit must be a number',
      'number.integer': 'Limit must be an integer',
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit cannot exceed 100',
    }),

  sort: Joi.string()
    .valid('name', 'email', 'createdAt', 'updatedAt')
    .default('createdAt')
    .messages({
      'any.only': 'Sort field must be one of: name, email, createdAt, updatedAt',
    }),

  order: Joi.string()
    .valid('asc', 'desc')
    .default('desc')
    .messages({
      'any.only': 'Order must be either asc or desc',
    }),

  search: Joi.string()
    .max(100)
    .optional()
    .messages({
      'string.max': 'Search term cannot exceed 100 characters',
    }),

  role: Joi.string()
    .valid('user', 'admin', 'moderator')
    .optional()
    .messages({
      'any.only': 'Role must be one of: user, admin, moderator',
    }),

  status: Joi.string()
    .valid('active', 'inactive', 'suspended', 'pending')
    .optional()
    .messages({
      'any.only': 'Status must be one of: active, inactive, suspended, pending',
    }),
});

// User ID parameter validation
const userIdSchema = Joi.object({
  id: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({
      'string.pattern.base': 'Invalid user ID format',
      'string.empty': 'User ID is required',
    }),
});

// File upload validation
const fileUploadSchema = Joi.object({
  fieldname: Joi.string().required(),
  originalname: Joi.string().required(),
  encoding: Joi.string().required(),
  mimetype: Joi.string()
    .valid('image/jpeg', 'image/png', 'image/gif', 'image/webp')
    .required()
    .messages({
      'any.only': 'Only JPEG, PNG, GIF, and WebP images are allowed',
    }),
  size: Joi.number()
    .max(5 * 1024 * 1024) // 5MB
    .required()
    .messages({
      'number.max': 'File size cannot exceed 5MB',
    }),
});

// Bulk operations validation
const bulkOperationSchema = Joi.object({
  userIds: Joi.array()
    .items(Joi.string().pattern(/^[0-9a-fA-F]{24}$/))
    .min(1)
    .max(100)
    .required()
    .messages({
      'array.min': 'At least one user ID is required',
      'array.max': 'Cannot process more than 100 users at once',
      'string.pattern.base': 'Invalid user ID format',
    }),

  operation: Joi.string()
    .valid('activate', 'deactivate', 'suspend', 'delete')
    .required()
    .messages({
      'any.only': 'Operation must be one of: activate, deactivate, suspend, delete',
    }),

  reason: Joi.string()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Reason cannot exceed 500 characters',
    }),
});

module.exports = {
  updateProfileSchema,
  querySchema,
  userIdSchema,
  fileUploadSchema,
  bulkOperationSchema,
};
