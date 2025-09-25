# Express.js Authentication Server

An industrial-grade backend server built with Express.js and MongoDB featuring comprehensive user authentication, security, and monitoring capabilities.

## 🚀 Features

### Core Authentication
- ✅ **User Registration & Login** with JWT authentication
- ✅ **Email Verification** for new accounts
- ✅ **Password Reset** via email with secure tokens
- ✅ **Account Security** with login attempt limiting and lockout
- ✅ **Session Management** with secure cookies

### Security & Monitoring
- ✅ **Comprehensive Security Middleware** (Helmet, CORS, Rate Limiting, HPP)
- ✅ **Input Validation & Sanitization** using Joi and express-validator
- ✅ **MongoDB Injection Protection** with express-mongo-sanitize
- ✅ **Request Size Limiting** and file upload validation
- ✅ **Security Event Logging** and monitoring
- ✅ **IP Whitelisting** for admin routes

### Code Quality & Testing
- ✅ **Industrial-Grade Architecture** with proper separation of concerns
- ✅ **Comprehensive Error Handling** with custom error classes
- ✅ **Structured Logging** with Winston
- ✅ **Unit & Integration Tests** with Jest
- ✅ **Code Quality Tools** (ESLint, Prettier, Husky)
- ✅ **Docker Support** with multi-stage builds

### Performance & Scalability
- ✅ **Database Connection Pooling** with Mongoose
- ✅ **Response Compression** with gzip
- ✅ **Request/Response Logging** with Morgan
- ✅ **Health Check Endpoints** for monitoring
- ✅ **Graceful Shutdown** handling

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js 18+ (LTS)
- **Framework**: Express.js 4.18+
- **Database**: MongoDB 7.0+ with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens) with refresh tokens
- **Email**: Nodemailer with SMTP support
- **Validation**: Joi + Express-validator
- **Logging**: Winston with structured logging
- **Testing**: Jest + Supertest
- **Code Quality**: ESLint + Prettier + Husky

### Security
- **Headers**: Helmet for security headers
- **CORS**: Configurable cross-origin resource sharing
- **Rate Limiting**: Express-rate-limit with multiple strategies
- **Input Sanitization**: Express-mongo-sanitize + HPP
- **Password Hashing**: BCrypt with configurable rounds
- **Session Management**: Express-session with MongoDB store

### DevOps & Deployment
- **Containerization**: Docker + Docker Compose
- **Process Management**: PM2 (recommended for production)
- **Monitoring**: Health checks + structured logging
- **Environment**: Multi-environment configuration

## 📋 Prerequisites

- **Node.js** 18+ (LTS recommended)
- **MongoDB** 7.0+ (local or cloud instance)
- **Email Service** (Gmail, SendGrid, etc.)
- **Docker** (optional, for containerized deployment)

## 🚀 Quick Start

### Option 1: Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd express-auth-server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Start MongoDB** (if running locally)
   ```bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:7.0
   
   # Or start your local MongoDB service
   ```

5. **Run the application**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

### Option 2: Docker Deployment

1. **Clone and start with Docker Compose**
   ```bash
   git clone <repository-url>
   cd express-auth-server
   docker-compose up -d
   ```

2. **Access the application**
   - API: http://localhost:3000
   - Health Check: http://localhost:3000/health
   - MongoDB: localhost:27017
   - Redis: localhost:6379

## ⚙️ Configuration

### Environment Variables

Create a `.env` file with the following variables:

```env
# Server Configuration
NODE_ENV=development
PORT=3000

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/auth-app

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here-minimum-32-characters
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-super-secret-jwt-refresh-key-here-minimum-32-characters
JWT_REFRESH_EXPIRE=30d

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Frontend Configuration
FRONTEND_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:3000

# Security Configuration
SESSION_SECRET=your-super-secret-session-key-here-minimum-32-characters
BCRYPT_ROUNDS=12

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=uploads/
```

## 📚 API Documentation

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Access | Rate Limit |
|--------|----------|-------------|---------|------------|
| POST | `/signup` | Register new user | Public | General |
| POST | `/login` | User login | Public | Auth (5/min) |
| POST | `/verify-email` | Verify email address | Public | General |
| POST | `/forgot-password` | Request password reset | Public | Password Reset (3/hour) |
| POST | `/reset-password` | Reset password with token | Public | Password Reset (3/hour) |

### User Routes (`/api/user`)

| Method | Endpoint | Description | Access | Rate Limit |
|--------|----------|-------------|---------|------------|
| GET | `/profile` | Get user profile | Private | General |
| PUT | `/profile` | Update user profile | Private | General |
| POST | `/change-password` | Change password | Private | General |
| GET | `/all` | Get all users (paginated) | Admin | General |

### System Routes

| Method | Endpoint | Description | Access | Rate Limit |
|--------|----------|-------------|---------|------------|
| GET | `/health` | Server health check | Public | None |
| GET | `/api` | API information | Public | General |

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev          # Start development server with nodemon
npm start           # Start production server

# Testing
npm test            # Run all tests
npm run test:watch  # Run tests in watch mode
npm run test:coverage # Run tests with coverage report

# Code Quality
npm run lint        # Run ESLint
npm run lint:fix    # Fix ESLint errors
npm run format      # Format code with Prettier
npm run format:check # Check code formatting

# Setup
npm run prepare     # Setup Husky git hooks
```

### Project Structure

```
src/
├── config/           # Configuration files
│   ├── config.js     # Main configuration
│   └── database.js   # Database connection
├── constants/        # Application constants
│   └── index.js      # All constants and enums
├── middleware/       # Express middleware
│   ├── auth.js       # Authentication middleware
│   ├── security.js   # Security middleware
│   └── validation.js # Validation middleware
├── models/           # Database models
│   └── User.js       # User model
├── routes/           # API routes
│   ├── auth.js       # Authentication routes
│   └── user.js       # User management routes
├── utils/            # Utility functions
│   ├── errors.js     # Error handling
│   ├── logger.js     # Logging utility
│   └── response.js   # Response utilities
├── validators/       # Validation schemas
│   ├── auth.js       # Auth validation
│   └── user.js       # User validation
└── server.js         # Main server file

tests/                # Test files
├── setup.js          # Test setup
└── auth.test.js      # Authentication tests

docker/               # Docker configuration
├── nginx.conf        # Nginx configuration
└── mongo-init.js     # MongoDB initialization

logs/                 # Log files (created at runtime)
uploads/              # File uploads (created at runtime)
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- auth.test.js
```

### Test Coverage

The project includes comprehensive test coverage for:
- Authentication flows (signup, login, password reset)
- User management operations
- Validation and error handling
- Security middleware
- Database operations

## 🐳 Docker Deployment

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild and start
docker-compose up --build -d
```

### Manual Docker Build

```bash
# Build image
docker build -t auth-server .

# Run container
docker run -d \
  --name auth-app \
  -p 3000:3000 \
  -e MONGODB_URI=mongodb://host.docker.internal:27017/auth-app \
  auth-server
```

## 📊 Monitoring & Logging

### Health Checks

- **Endpoint**: `GET /health`
- **Response**: Server status, uptime, memory usage, database connection
- **Use Case**: Load balancer health checks, monitoring systems

### Logging

The application uses structured logging with Winston:

- **Development**: Console output with colors
- **Production**: File-based logging with rotation
- **Log Levels**: error, warn, info, debug
- **Log Files**: `logs/error.log`, `logs/combined.log`

### Security Monitoring

- Failed login attempts
- Rate limit violations
- Suspicious activity
- Security events

## 🔒 Security Features

### Authentication Security
- JWT tokens with configurable expiration
- Refresh token rotation
- Account lockout after failed attempts
- Secure password requirements

### Input Security
- Request size limiting
- Input validation and sanitization
- MongoDB injection protection
- XSS protection

### Network Security
- CORS configuration
- Security headers (Helmet)
- Rate limiting
- IP whitelisting (optional)

## 🚀 Production Deployment

### Environment Setup

1. **Set production environment variables**
2. **Configure reverse proxy (Nginx)**
3. **Set up SSL certificates**
4. **Configure monitoring and logging**
5. **Set up backup strategies**

### Performance Optimization

- Database connection pooling
- Response compression
- Caching strategies
- Load balancing

### Monitoring

- Health check endpoints
- Structured logging
- Error tracking
- Performance metrics

## Security Features

### Password Requirements
- Minimum 6 characters
- At least one lowercase letter
- At least one uppercase letter
- At least one number

### Account Protection
- Account lockout after 5 failed login attempts
- 2-hour lockout duration
- Rate limiting (100 requests per 15 minutes per IP)


### Email Security
- Email verification for new accounts
- Secure password reset tokens (10-minute expiry)
- Email verification tokens (24-hour expiry)

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `PORT` | Server port | No | 3000 |
| `NODE_ENV` | Environment | No | development |
| `MONGODB_URI` | MongoDB connection string | Yes | - |
| `JWT_SECRET` | JWT signing secret | Yes | - |
| `JWT_EXPIRE` | JWT expiration time | No | 7d |
| `EMAIL_HOST` | SMTP host | Yes | - |
| `EMAIL_PORT` | SMTP port | No | 587 |
| `EMAIL_USER` | SMTP username | Yes | - |
| `EMAIL_PASS` | SMTP password | Yes | - |
| `FRONTEND_URL` | Frontend URL for email links | No | http://localhost:3000 |

## Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  isEmailVerified: Boolean,
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
  lastLogin: Date,
  loginAttempts: Number,
  lockUntil: Date,
  role: String (user/admin),
  createdAt: Date,
  updatedAt: Date
}
```

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [] // Validation errors (if any)
}
```

## Development

### Project Structure
```
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
├── env.example           # Environment variables template
├── models/
│   └── User.js           # User model
├── routes/
│   ├── auth.js           # Authentication routes
│   └── user.js           # User management routes
├── middleware/
│   └── auth.js           # Authentication middleware
└── README.md             # This file
```

### Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the ISC License.

## Support

For support and questions, please create an issue in the repository.
