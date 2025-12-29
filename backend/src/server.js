/**
 * E-Attestation System - Main Server Entry Point
 * 
 * This file initializes the Express server, connects to databases,
 * sets up middleware, and starts the application.
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const { sequelize, universityDB } = require('./config/database');
const logger = require('./config/logger');
const errorHandler = require('./middleware/errorHandler');
const { initializeFabricGateway } = require('./blockchain/fabricGateway');

// Import Routes
const authRoutes = require('./routes/auth.routes');
const universityRoutes = require('./routes/university.routes');
const hecRoutes = require('./routes/hec.routes');
const studentRoutes = require('./routes/student.routes');
const verifyRoutes = require('./routes/verify.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

// ===========================================
// Security Middleware
// ===========================================

// Helmet for security headers
app.use(helmet());

// CORS configuration
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    message: {
        success: false,
        message: 'Too many requests, please try again later.'
    }
});
app.use('/api/', limiter);

// ===========================================
// General Middleware
// ===========================================

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use(morgan('combined', {
    stream: { write: message => logger.info(message.trim()) }
}));

// ===========================================
// API Routes
// ===========================================

const API_PREFIX = process.env.API_PREFIX || '/api/v1';

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'E-Attestation API is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV
    });
});

// Mount routes
app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/university`, universityRoutes);
app.use(`${API_PREFIX}/hec`, hecRoutes);
app.use(`${API_PREFIX}/student`, studentRoutes);
app.use(`${API_PREFIX}/verify`, verifyRoutes);
app.use(`${API_PREFIX}/admin`, adminRoutes);

// ===========================================
// Error Handling
// ===========================================

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found',
        path: req.originalUrl
    });
});

// Global error handler
app.use(errorHandler);

// ===========================================
// Server Initialization
// ===========================================

const PORT = process.env.PORT || 3001;

/**
 * Initialize all connections and start server
 */
async function startServer() {
    try {
        // Connect to main database
        await sequelize.authenticate();
        logger.info('✅ Connected to main database');

        // Sync database models (development only)
        // Note: Tables are created by seeder, just verify connection
        if (process.env.NODE_ENV === 'development') {
            // Using sync without alter/force since seeder handles table creation
            await sequelize.sync();
            logger.info('✅ Database models synchronized');
        }

        // Connect to university ERP database (read-only)
        try {
            await universityDB.authenticate();
            logger.info('✅ Connected to University ERP database');
        } catch (error) {
            logger.warn('⚠️ University ERP database not available:', error.message);
        }

        // Initialize Hyperledger Fabric Gateway
        try {
            await initializeFabricGateway();
            logger.info('✅ Hyperledger Fabric gateway initialized');
        } catch (error) {
            logger.warn('⚠️ Fabric gateway not available:', error.message);
        }

        // Start server
        app.listen(PORT, () => {
            logger.info(`🚀 E-Attestation API running on port ${PORT}`);
            logger.info(`📡 Environment: ${process.env.NODE_ENV}`);
            logger.info(`🔗 API Prefix: ${API_PREFIX}`);
        });

    } catch (error) {
        logger.error('Failed to start server:', error);
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGTERM', async () => {
    logger.info('SIGTERM received. Shutting down gracefully...');
    await sequelize.close();
    process.exit(0);
});

process.on('SIGINT', async () => {
    logger.info('SIGINT received. Shutting down gracefully...');
    await sequelize.close();
    process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Start the server
startServer();

module.exports = app;
