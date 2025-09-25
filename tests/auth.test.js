/**
 * Authentication tests
 */

const request = require('supertest');
const app = require('../src/server');
const User = require('../src/models/User');
const { testUtils } = require('./setup');

describe('Authentication', () => {
  describe('POST /api/auth/signup', () => {
    it('should register a new user successfully', async () => {
      const userData = testUtils.createTestUser();
      
      const response = await request(app)
        .post('/api/auth/signup')
        .send(userData)
        .expect(201);
      
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('User registered successfully');
      expect(response.body.data.user.email).toBe(userData.email);
      expect(response.body.data.user.name).toBe(userData.name);
      expect(response.body.data.token).toBeDefined();
      
      // Verify user was created in database
      const user = await User.findByEmail(userData.email);
      expect(user).toBeTruthy();
      expect(user.isEmailVerified).toBe(false);
    });
    
    it('should fail with invalid email format', async () => {
      const userData = testUtils.createTestUser({ email: 'invalid-email' });
      
      const response = await request(app)
        .post('/api/auth/signup')
        .send(userData)
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Validation failed');
    });
    
    it('should fail with weak password', async () => {
      const userData = testUtils.createTestUser({ password: '123' });
      
      const response = await request(app)
        .post('/api/auth/signup')
        .send(userData)
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Validation failed');
    });
    
    it('should fail with duplicate email', async () => {
      const userData = testUtils.createTestUser();
      
      // Create first user
      await request(app)
        .post('/api/auth/signup')
        .send(userData)
        .expect(201);
      
      // Try to create second user with same email
      const response = await request(app)
        .post('/api/auth/signup')
        .send(userData)
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('User already exists');
    });
  });
  
  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Create a test user
      const userData = testUtils.createTestUser();
      await request(app)
        .post('/api/auth/signup')
        .send(userData);
    });
    
    it('should login with valid credentials', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'TestPassword123!',
      };
      
      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Login successful');
      expect(response.body.data.user.email).toBe(loginData.email);
      expect(response.body.data.token).toBeDefined();
    });
    
    it('should fail with invalid email', async () => {
      const loginData = {
        email: 'nonexistent@example.com',
        password: 'TestPassword123!',
      };
      
      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(401);
      
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid credentials');
    });
    
    it('should fail with invalid password', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'WrongPassword123!',
      };
      
      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(401);
      
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid credentials');
    });
    
    it('should fail with missing credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({})
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Validation failed');
    });
  });
  
  describe('POST /api/auth/forgot-password', () => {
    beforeEach(async () => {
      // Create a test user
      const userData = testUtils.createTestUser();
      await request(app)
        .post('/api/auth/signup')
        .send(userData);
    });
    
    it('should send password reset email for existing user', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'test@example.com' })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('password reset link has been sent');
    });
    
    it('should return success even for non-existent user (security)', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'nonexistent@example.com' })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('password reset link has been sent');
    });
    
    it('should fail with invalid email format', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'invalid-email' })
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Validation failed');
    });
  });
  
  describe('POST /api/auth/reset-password', () => {
    let resetToken;
    
    beforeEach(async () => {
      // Create a test user
      const userData = testUtils.createTestUser();
      await request(app)
        .post('/api/auth/signup')
        .send(userData);
      
      // Get reset token
      const user = await User.findByEmail('test@example.com');
      resetToken = user.generatePasswordResetToken();
      await user.save();
    });
    
    it('should reset password with valid token', async () => {
      const resetData = {
        token: resetToken,
        password: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
      };
      
      const response = await request(app)
        .post('/api/auth/reset-password')
        .send(resetData)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Password reset successfully');
    });
    
    it('should fail with invalid token', async () => {
      const resetData = {
        token: 'invalid-token',
        password: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
      };
      
      const response = await request(app)
        .post('/api/auth/reset-password')
        .send(resetData)
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid or expired reset token');
    });
    
    it('should fail with mismatched passwords', async () => {
      const resetData = {
        token: resetToken,
        password: 'NewPassword123!',
        confirmPassword: 'DifferentPassword123!',
      };
      
      const response = await request(app)
        .post('/api/auth/reset-password')
        .send(resetData)
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Validation failed');
    });
  });
});
