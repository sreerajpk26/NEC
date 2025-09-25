/**
 * Main server file - Express.js Authentication Server
 * Industrial-grade backend with comprehensive security and monitoring
 */

// Handle uncaught exceptions and unhandled rejections
require('express-async-errors');
require('./utils/errors').ErrorHandler.handleUncaughtException();
require('./utils/errors').ErrorHandler.handleUnhandledRejection();

const express = require('express');
const compression = require('compression');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const MongoStore = require('connect-mongo');

// Import configurations and utilities
const config = require('./config/config');
const database = require('./config/database');
const logger = require('./utils/logger');
const { ErrorHandler } = require('./utils/errors');
const ResponseHandler = require('./utils/response');

// Import middleware
const {
  helmetConfig,
  corsConfig,
  generalRateLimit,
  authRateLimit,
  passwordResetRateLimit,
  speedLimiter,
  mongoSanitizeConfig,
  hppConfig,
  requestSizeLimit,
  securityHeaders,
  requestLogger,
} = require('./middleware/security');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');

// Create Express app
const app = express();

// Trust proxy (for rate limiting and IP detection)
app.set('trust proxy', 1);

// Security middleware (order matters!)
app.use(helmetConfig);
app.use(corsConfig);
app.use(securityHeaders);
app.use(mongoSanitizeConfig);
app.use(hppConfig);

// Compression middleware
app.use(compression());

// Body parsing middleware
app.use(express.json({ 
  limit: '10mb',
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie and session middleware
app.use(cookieParser());
app.use(session({
  secret: config.security.sessionSecret,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: config.database.uri,
    touchAfter: 24 * 3600, // lazy session update
  }),
  cookie: {
    secure: config.isProduction,
    httpOnly: true,
    maxAge: config.security.sessionTimeout,
    sameSite: 'strict',
  },
}));

// Request size limiting
app.use(requestSizeLimit);

// Logging middleware
app.use(morgan('combined', { stream: logger.stream }));
app.use(requestLogger);

// Rate limiting
app.use(generalRateLimit);
app.use(speedLimiter);

// Health check endpoint (before rate limiting)
app.get('/health', (req, res) => {
  const healthCheck = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.env,
    version: process.env.npm_package_version || '1.0.0',
    database: database.isConnected() ? 'connected' : 'disconnected',
    memory: process.memoryUsage(),
  };
  
  res.status(200).json(healthCheck);
});

// API routes with specific rate limiting
app.use('/api/auth', authRateLimit, authRoutes);
app.use('/api/auth/forgot-password', passwordResetRateLimit);
app.use('/api/auth/reset-password', passwordResetRateLimit);
app.use('/api/user', userRoutes);

// API documentation endpoint
app.get('/api', (req, res) => {
  ResponseHandler.success(res, 'Authentication API', {
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      user: '/api/user',
      health: '/health',
    },
    documentation: 'https://github.com/your-repo/docs',
  });
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  ResponseHandler.notFound(res, 'API endpoint not found');
});

// 404 handler for all other routes
app.use('*', (req, res) => {
  ResponseHandler.notFound(res, 'Route not found');
});

// Global error handling middleware
app.use(ErrorHandler.handleError);

// Graceful shutdown handling
const gracefulShutdown = (signal) => {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);
  
  server.close(async () => {
    logger.info('HTTP server closed');
    
    try {
      await database.disconnect();
      logger.info('Database connection closed');
      process.exit(0);
    } catch (error) {
      logger.error('Error during graceful shutdown:', error);
      process.exit(1);
    }
  });
  
  // Force close after 30 seconds
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 30000);
};

// Start server
const startServer = async () => {
  try {
    // Connect to database
    await database.connect();
    
    // Start HTTP server
    const server = app.listen(config.port, () => {
      logger.info(`🚀 Server running on port ${config.port}`);
      logger.info(`📊 Environment: ${config.env}`);
      logger.info(`🔗 Health check: http://localhost:${config.port}/health`);
      logger.info(`📚 API docs: http://localhost:${config.port}/api`);
    });

    // Handle server errors
    server.on('error', (error) => {
      if (error.syscall !== 'listen') {
        throw error;
      }

      const bind = typeof config.port === 'string' ? 'Pipe ' + config.port : 'Port ' + config.port;

      switch (error.code) {
        case 'EACCES':
          logger.error(`${bind} requires elevated privileges`);
          process.exit(1);
          break;
        case 'EADDRINUSE':
          logger.error(`${bind} is already in use`);
          process.exit(1);
          break;
        default:
          throw error;
      }
    });

    // Graceful shutdown handlers
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    
    return server;
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
const server = startServer();

module.exports = app;
