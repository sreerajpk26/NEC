const Joi = require('joi');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

// Define validation schema
const envSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  
  PORT: Joi.number()
    .port()
    .default(3000),
  
  MONGODB_URI: Joi.string()
    .required()
    .description('MongoDB connection string'),
  
  JWT_SECRET: Joi.string()
    .min(32)
    .required()
    .description('JWT secret key'),
  
  JWT_EXPIRE: Joi.string()
    .default('7d')
    .description('JWT expiration time'),
  
  JWT_REFRESH_SECRET: Joi.string()
    .min(32)
    .required()
    .description('JWT refresh secret key'),
  
  JWT_REFRESH_EXPIRE: Joi.string()
    .default('30d')
    .description('JWT refresh expiration time'),
  
  EMAIL_HOST: Joi.string()
    .required()
    .description('SMTP host'),
  
  EMAIL_PORT: Joi.number()
    .port()
    .default(587),
  
  EMAIL_USER: Joi.string()
    .email()
    .required()
    .description('SMTP username'),
  
  EMAIL_PASS: Joi.string()
    .required()
    .description('SMTP password'),
  
  FRONTEND_URL: Joi.string()
    .uri()
    .default('http://localhost:3000')
    .description('Frontend URL'),
  
  REDIS_URL: Joi.string()
    .uri()
    .optional()
    .description('Redis connection string'),
  
  RATE_LIMIT_WINDOW_MS: Joi.number()
    .default(15 * 60 * 1000) // 15 minutes
    .description('Rate limit window in milliseconds'),
  
  RATE_LIMIT_MAX_REQUESTS: Joi.number()
    .default(100)
    .description('Maximum requests per window'),
  
  BCRYPT_ROUNDS: Joi.number()
    .default(12)
    .description('BCrypt salt rounds'),
  
  SESSION_SECRET: Joi.string()
    .min(32)
    .required()
    .description('Session secret key'),
  
  LOG_LEVEL: Joi.string()
    .valid('error', 'warn', 'info', 'debug')
    .default('info')
    .description('Log level'),
  
  CORS_ORIGIN: Joi.string()
    .default('http://localhost:3000')
    .description('CORS origin'),
  
  MAX_FILE_SIZE: Joi.number()
    .default(5 * 1024 * 1024) // 5MB
    .description('Maximum file upload size'),
  
  UPLOAD_PATH: Joi.string()
    .default('uploads/')
    .description('File upload path')
}).unknown();

// Validate environment variables
const { error, value: envVars } = envSchema.validate(process.env);

if (error) {
  throw new Error(`Config validation error: ${error.message}`);
}

// Export configuration
const config = {
  env: envVars.NODE_ENV,
  port: envVars.PORT,
  
  database: {
    uri: envVars.MONGODB_URI,
  },
  
  jwt: {
    secret: envVars.JWT_SECRET,
    expire: envVars.JWT_EXPIRE,
    refreshSecret: envVars.JWT_REFRESH_SECRET,
    refreshExpire: envVars.JWT_REFRESH_EXPIRE,
  },
  
  email: {
    host: envVars.EMAIL_HOST,
    port: envVars.EMAIL_PORT,
    user: envVars.EMAIL_USER,
    pass: envVars.EMAIL_PASS,
  },
  
  frontend: {
    url: envVars.FRONTEND_URL,
  },
  
  redis: {
    url: envVars.REDIS_URL,
  },
  
  rateLimit: {
    windowMs: envVars.RATE_LIMIT_WINDOW_MS,
    max: envVars.RATE_LIMIT_MAX_REQUESTS,
  },
  
  security: {
    bcryptRounds: envVars.BCRYPT_ROUNDS,
    sessionSecret: envVars.SESSION_SECRET,
  },
  
  logging: {
    level: envVars.LOG_LEVEL,
  },
  
  cors: {
    origin: envVars.CORS_ORIGIN,
  },
  
  upload: {
    maxFileSize: envVars.MAX_FILE_SIZE,
    path: envVars.UPLOAD_PATH,
  },
  
  isDevelopment: envVars.NODE_ENV === 'development',
  isProduction: envVars.NODE_ENV === 'production',
  isTest: envVars.NODE_ENV === 'test',
};

module.exports = config;
