/**
 * Authentication Middleware
 * 
 * Handles JWT verification and user authentication.
 */

const jwt = require('jsonwebtoken');
const { User, Organization } = require('../models');
const logger = require('../config/logger');
const { ERROR_CODES } = require('../config/constants');

/**
 * Verify JWT token and attach user to request
 */
const authenticate = async (req, res, next) => {
    try {
        // Get token from header
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                error: ERROR_CODES.UNAUTHORIZED,
                message: 'No token provided. Please login to continue.'
            });
        }

        const token = authHeader.split(' ')[1];

        // Verify token
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({
                    success: false,
                    error: ERROR_CODES.TOKEN_EXPIRED,
                    message: 'Token has expired. Please login again.'
                });
            }
            throw error;
        }

        // Get user from database
        const user = await User.findByPk(decoded.userId, {
            include: [{
                model: Organization,
                as: 'organization',
                attributes: ['id', 'name', 'code', 'type', 'mspId']
            }]
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                error: ERROR_CODES.UNAUTHORIZED,
                message: 'User not found. Please login again.'
            });
        }

        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                error: ERROR_CODES.UNAUTHORIZED,
                message: 'Account is deactivated. Please contact administrator.'
            });
        }

        // Attach user to request
        req.user = user;
        req.userId = user.id;
        req.userRole = user.role;

        next();
    } catch (error) {
        logger.error('Authentication error:', error);
        return res.status(401).json({
            success: false,
            error: ERROR_CODES.UNAUTHORIZED,
            message: 'Invalid token. Please login again.'
        });
    }
};

/**
 * Optional authentication - doesn't fail if no token
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return next();
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findByPk(decoded.userId);
        
        if (user && user.isActive) {
            req.user = user;
            req.userId = user.id;
            req.userRole = user.role;
        }

        next();
    } catch (error) {
        // Continue without user
        next();
    }
};

module.exports = {
    authenticate,
    optionalAuth
};
