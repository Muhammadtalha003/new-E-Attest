/**
 * Authentication Service
 * 
 * Handles user authentication, token generation, and password management.
 */

const jwt = require('jsonwebtoken');
const { User, Organization, AuditLog } = require('../models');
const logger = require('../config/logger');
const { ROLES, ERROR_CODES } = require('../config/constants');
const { ApiError } = require('../middleware/errorHandler');

class AuthService {
    /**
     * Authenticate user and generate tokens
     */
    async login(email, password, ipAddress, userAgent) {
        // Find user
        const user = await User.findOne({
            where: { email },
            include: [{
                model: Organization,
                as: 'organization',
                attributes: ['id', 'name', 'code', 'type']
            }]
        });

        if (!user) {
            throw new ApiError(401, 'Invalid email or password', ERROR_CODES.INVALID_CREDENTIALS);
        }

        if (!user.isActive) {
            throw new ApiError(401, 'Account is deactivated', ERROR_CODES.UNAUTHORIZED);
        }

        // Verify password
        const isValidPassword = await user.comparePassword(password);
        if (!isValidPassword) {
            // Log failed attempt
            await this.logAuthAttempt(null, 'LOGIN_FAILED', email, ipAddress, userAgent, false);
            throw new ApiError(401, 'Invalid email or password', ERROR_CODES.INVALID_CREDENTIALS);
        }

        // Generate tokens
        const accessToken = this.generateAccessToken(user);
        const refreshToken = this.generateRefreshToken(user);

        // Update user
        await user.update({
            lastLogin: new Date(),
            refreshToken
        });

        // Log successful login
        await this.logAuthAttempt(user.id, 'LOGIN_SUCCESS', email, ipAddress, userAgent, true);

        logger.info(`User logged in: ${user.email}`);

        return {
            user: user.toSafeObject(),
            accessToken,
            refreshToken,
            expiresIn: process.env.JWT_EXPIRES_IN || '24h'
        };
    }

    /**
     * Register new user
     */
    async register(userData, creatorId = null) {
        // Check if email exists
        const existingUser = await User.findOne({ where: { email: userData.email } });
        if (existingUser) {
            throw new ApiError(409, 'Email already registered', ERROR_CODES.DUPLICATE_ENTRY);
        }

        // Validate organization if provided
        if (userData.organizationId) {
            const org = await Organization.findByPk(userData.organizationId);
            if (!org) {
                throw new ApiError(400, 'Invalid organization', ERROR_CODES.VALIDATION_ERROR);
            }
        }

        // Create user
        const user = await User.create({
            email: userData.email,
            password: userData.password,
            firstName: userData.firstName,
            lastName: userData.lastName,
            role: userData.role || ROLES.STUDENT,
            organizationId: userData.organizationId || null,
            studentRefId: userData.studentRefId || null,
            isActive: true
        });

        logger.info(`New user registered: ${user.email} with role ${user.role}`);

        // Log registration
        await AuditLog.create({
            userId: creatorId || user.id,
            action: 'USER_REGISTERED',
            entityType: 'User',
            entityId: user.id,
            description: `New user registered: ${user.email}`,
            newValue: { email: user.email, role: user.role }
        });

        return user.toSafeObject();
    }

    /**
     * Refresh access token
     */
    async refreshAccessToken(refreshToken) {
        if (!refreshToken) {
            throw new ApiError(401, 'Refresh token required', ERROR_CODES.UNAUTHORIZED);
        }

        // Verify refresh token
        let decoded;
        try {
            decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        } catch (error) {
            throw new ApiError(401, 'Invalid refresh token', ERROR_CODES.UNAUTHORIZED);
        }

        // Find user
        const user = await User.findOne({
            where: {
                id: decoded.userId,
                refreshToken
            }
        });

        if (!user || !user.isActive) {
            throw new ApiError(401, 'Invalid refresh token', ERROR_CODES.UNAUTHORIZED);
        }

        // Generate new access token
        const accessToken = this.generateAccessToken(user);

        return {
            accessToken,
            expiresIn: process.env.JWT_EXPIRES_IN || '24h'
        };
    }

    /**
     * Logout user
     */
    async logout(userId) {
        await User.update(
            { refreshToken: null },
            { where: { id: userId } }
        );

        await AuditLog.create({
            userId,
            action: 'LOGOUT',
            description: 'User logged out'
        });

        logger.info(`User logged out: ${userId}`);
    }

    /**
     * Change password
     */
    async changePassword(userId, currentPassword, newPassword) {
        const user = await User.findByPk(userId);
        
        if (!user) {
            throw new ApiError(404, 'User not found', ERROR_CODES.NOT_FOUND);
        }

        // Verify current password
        const isValid = await user.comparePassword(currentPassword);
        if (!isValid) {
            throw new ApiError(400, 'Current password is incorrect', ERROR_CODES.INVALID_CREDENTIALS);
        }

        // Update password
        user.password = newPassword;
        await user.save();

        // Invalidate refresh token
        await user.update({ refreshToken: null });

        await AuditLog.create({
            userId,
            action: 'PASSWORD_CHANGED',
            entityType: 'User',
            entityId: userId,
            description: 'User changed password'
        });

        logger.info(`Password changed for user: ${userId}`);

        return { message: 'Password changed successfully' };
    }

    /**
     * Generate JWT access token
     */
    generateAccessToken(user) {
        return jwt.sign(
            {
                userId: user.id,
                email: user.email,
                role: user.role,
                organizationId: user.organizationId
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
        );
    }

    /**
     * Generate JWT refresh token
     */
    generateRefreshToken(user) {
        return jwt.sign(
            {
                userId: user.id,
                type: 'refresh'
            },
            process.env.JWT_REFRESH_SECRET,
            { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
        );
    }

    /**
     * Log authentication attempt
     */
    async logAuthAttempt(userId, action, email, ipAddress, userAgent, success) {
        await AuditLog.create({
            userId,
            action,
            description: `Authentication attempt for ${email}`,
            ipAddress,
            userAgent,
            status: success ? 'success' : 'failure',
            metadata: { email }
        });
    }

    /**
     * Get user profile
     */
    async getProfile(userId) {
        const user = await User.findByPk(userId, {
            include: [{
                model: Organization,
                as: 'organization',
                attributes: ['id', 'name', 'code', 'type', 'logoUrl']
            }]
        });

        if (!user) {
            throw new ApiError(404, 'User not found', ERROR_CODES.NOT_FOUND);
        }

        return user.toSafeObject();
    }

    /**
     * Update user profile
     */
    async updateProfile(userId, updateData) {
        const user = await User.findByPk(userId);
        
        if (!user) {
            throw new ApiError(404, 'User not found', ERROR_CODES.NOT_FOUND);
        }

        // Only allow certain fields to be updated
        const allowedFields = ['firstName', 'lastName'];
        const updates = {};
        
        for (const field of allowedFields) {
            if (updateData[field] !== undefined) {
                updates[field] = updateData[field];
            }
        }

        await user.update(updates);

        return user.toSafeObject();
    }
}

module.exports = new AuthService();
