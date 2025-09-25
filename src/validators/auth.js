const Joi = require('joi');
const { VALIDATION, SECURITY } = require('../constants');

/**
 * Authentication validation schemas
 */

// User registration validation
const signupSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(50)
    .pattern(VALIDATION.NAME_REGEX)
    .required()
    .messages({
      'string.empty': 'Name is required',
      'string.min': 'Name must be at least 2 characters long',
      'string.max': 'Name cannot exceed 50 characters',
      'string.pattern.base': 'Name can only contain letters, spaces, hyphens, and apostrophes',
    }),

  email: Joi.string()
    .email()
    .lowercase()
    .trim()
    .required()
    .messages({
      'string.empty': 'Email is required',
      'string.email': 'Please provide a valid email address',
    }),

  password: Joi.string()
    .min(SECURITY.PASSWORD_MIN_LENGTH)
    .max(SECURITY.PASSWORD_MAX_LENGTH)
    .pattern(VALIDATION.PASSWORD_REGEX)
    .required()
    .messages({
      'string.empty': 'Password is required',
      'string.min': `Password must be at least ${SECURITY.PASSWORD_MIN_LENGTH} characters long`,
      'string.max': `Password cannot exceed ${SECURITY.PASSWORD_MAX_LENGTH} characters`,
      'string.pattern.base': 'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character',
    }),

  confirmPassword: Joi.string()
    .valid(Joi.ref('password'))
    .required()
    .messages({
      'any.only': 'Passwords do not match',
      'string.empty': 'Password confirmation is required',
    }),
});

// User login validation
const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .lowercase()
    .trim()
    .required()
    .messages({
      'string.empty': 'Email is required',
      'string.email': 'Please provide a valid email address',
    }),

  password: Joi.string()
    .required()
    .messages({
      'string.empty': 'Password is required',
    }),
});

// Email verification validation
const emailVerificationSchema = Joi.object({
  token: Joi.string()
    .required()
    .messages({
      'string.empty': 'Verification token is required',
    }),
});

// Forgot password validation
const forgotPasswordSchema = Joi.object({
  email: Joi.string()
    .email()
    .lowercase()
    .trim()
    .required()
    .messages({
      'string.empty': 'Email is required',
      'string.email': 'Please provide a valid email address',
    }),
});

// Reset password validation
const resetPasswordSchema = Joi.object({
  token: Joi.string()
    .required()
    .messages({
      'string.empty': 'Reset token is required',
    }),

  password: Joi.string()
    .min(SECURITY.PASSWORD_MIN_LENGTH)
    .max(SECURITY.PASSWORD_MAX_LENGTH)
    .pattern(VALIDATION.PASSWORD_REGEX)
    .required()
    .messages({
      'string.empty': 'Password is required',
      'string.min': `Password must be at least ${SECURITY.PASSWORD_MIN_LENGTH} characters long`,
      'string.max': `Password cannot exceed ${SECURITY.PASSWORD_MAX_LENGTH} characters`,
      'string.pattern.base': 'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character',
    }),

  confirmPassword: Joi.string()
    .valid(Joi.ref('password'))
    .required()
    .messages({
      'any.only': 'Passwords do not match',
      'string.empty': 'Password confirmation is required',
    }),
});

// Change password validation
const changePasswordSchema = Joi.object({
  currentPassword: Joi.string()
    .required()
    .messages({
      'string.empty': 'Current password is required',
    }),

  newPassword: Joi.string()
    .min(SECURITY.PASSWORD_MIN_LENGTH)
    .max(SECURITY.PASSWORD_MAX_LENGTH)
    .pattern(VALIDATION.PASSWORD_REGEX)
    .required()
    .messages({
      'string.empty': 'New password is required',
      'string.min': `Password must be at least ${SECURITY.PASSWORD_MIN_LENGTH} characters long`,
      'string.max': `Password cannot exceed ${SECURITY.PASSWORD_MAX_LENGTH} characters`,
      'string.pattern.base': 'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character',
    }),

  confirmNewPassword: Joi.string()
    .valid(Joi.ref('newPassword'))
    .required()
    .messages({
      'any.only': 'Passwords do not match',
      'string.empty': 'Password confirmation is required',
    }),
});

// Refresh token validation
const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string()
    .required()
    .messages({
      'string.empty': 'Refresh token is required',
    }),
});

module.exports = {
  signupSchema,
  loginSchema,
  emailVerificationSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  refreshTokenSchema,
};
