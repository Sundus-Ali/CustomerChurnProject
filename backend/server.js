/**
 * ===========================================
 * Telco Churn Management System - Server Entry Point
 * ===========================================
 * 
 * This is the main entry point for the Express.js backend server.
 * It initializes the database connection, configures middleware,
 * and sets up all API routes.
 */

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

// Load environment variables from .env file
dotenv.config();

// Initialize Express application
const app = express();

// ===========================================
// DATABASE CONNECTION
// ===========================================
// Connect to MongoDB database
connectDB();

// ===========================================
// MIDDLEWARE CONFIGURATION
// ===========================================

// Enable CORS for frontend communication
// Allows requests from the frontend origin specified in .env
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parse JSON request bodies
// Limit set to 10mb for potential large data uploads
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

// HTTP request logging in development mode
// Logs method, url, status, response time, and content length
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ===========================================
// API ROUTES
// ===========================================

// Health check endpoint - useful for monitoring and load balancers
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Telco Churn API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// Authentication routes - login, register, logout, profile
app.use('/api/auth', require('./routes/authRoutes'));

// Customer routes - CRUD operations for customer management
app.use('/api/customers', require('./routes/customerRoutes'));

// Churn routes - prediction, analytics, and trends
app.use('/api/churn', require('./routes/churnRoutes'));

// ===========================================
// ERROR HANDLING MIDDLEWARE
// ===========================================

// Handle 404 - Route not found
app.use(notFound);

// Global error handler - catches all errors and sends formatted response
app.use(errorHandler);

// ===========================================
// SERVER INITIALIZATION
// ===========================================

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log('===========================================');
  console.log(`🚀 Telco Churn API Server Started`);
  console.log(`📡 Environment: ${process.env.NODE_ENV}`);
  console.log(`🌐 Server running on port: ${PORT}`);
  console.log(`📍 API Base URL: http://localhost:${PORT}/api`);
  console.log('===========================================');
});

// ===========================================
// GRACEFUL SHUTDOWN HANDLING
// ===========================================

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error(`❌ Unhandled Rejection: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error(`❌ Uncaught Exception: ${err.message}`);
  process.exit(1);
});

// Handle SIGTERM signal for graceful shutdown
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('💤 Process terminated');
  });
});

module.exports = app;
