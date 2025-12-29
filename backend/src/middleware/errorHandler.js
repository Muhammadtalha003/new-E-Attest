/**
 * Global Error Handler Middleware
 * 
 * Catches and formats all errors consistently.
 */

const logger = require('../config/logger');
const { ERROR_CODES } = require('../config/constants');

/**
 * Custom API Error class
 */
class ApiError extends Error {
    constructor(statusCode, message, errorCode = null, details = null) {
        super(message);
        this.statusCode = statusCode;
        this.errorCode = errorCode;
        this.details = details;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

/**
 * Error handler middleware
 */
const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';
    let errorCode = err.errorCode || ERROR_CODES.DATABASE_ERROR;
    let details = err.details || null;

    // Log the error
    if (statusCode >= 500) {
        logger.error('Server Error:', {
            message: err.message,
            stack: err.stack,
            path: req.path,
            method: req.method,
            userId: req.userId
        });
    } else {
        logger.warn('Client Error:', {
            message: err.message,
            path: req.path,
            method: req.method,
            statusCode
        });
    }

    // Handle Sequelize errors
    if (err.name === 'SequelizeValidationError') {
        statusCode = 400;
        errorCode = ERROR_CODES.VALIDATION_ERROR;
        message = 'Validation error';
        details = err.errors.map(e => ({
            field: e.path,
            message: e.message
        }));
    }

    if (err.name === 'SequelizeUniqueConstraintError') {
        statusCode = 409;
        errorCode = ERROR_CODES.DUPLICATE_ENTRY;
        message = 'Duplicate entry';
        details = err.errors.map(e => ({
            field: e.path,
            message: `${e.path} already exists`
        }));
    }

    if (err.name === 'SequelizeForeignKeyConstraintError') {
        statusCode = 400;
        errorCode = ERROR_CODES.VALIDATION_ERROR;
        message = 'Invalid reference';
    }

    // Handle JWT errors
    if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        errorCode = ERROR_CODES.UNAUTHORIZED;
        message = 'Invalid token';
    }

    if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        errorCode = ERROR_CODES.TOKEN_EXPIRED;
        message = 'Token has expired';
    }

    // Handle validation errors from express-validator
    if (err.array && typeof err.array === 'function') {
        statusCode = 400;
        errorCode = ERROR_CODES.VALIDATION_ERROR;
        message = 'Validation error';
        details = err.array();
    }

    // Send response
    const response = {
        success: false,
        error: errorCode,
        message
    };

    // Include details in development or if explicitly set
    if (details) {
        response.details = details;
    }

    // Include stack trace in development
    if (process.env.NODE_ENV === 'development' && err.stack) {
        response.stack = err.stack;
    }

    res.status(statusCode).json(response);
};

/**
 * Not found handler
 */
const notFoundHandler = (req, res) => {
    res.status(404).json({
        success: false,
        error: ERROR_CODES.NOT_FOUND,
        message: `Route ${req.method} ${req.path} not found`
    });
};

module.exports = errorHandler;
module.exports.ApiError = ApiError;
module.exports.notFoundHandler = notFoundHandler;
