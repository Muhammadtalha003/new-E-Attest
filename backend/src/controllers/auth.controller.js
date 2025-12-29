/**
 * Authentication Controller
 * 
 * Handles authentication endpoints.
 */

const authService = require('../services/auth.service');
const { successResponse, createdResponse, errorResponse } = require('../utils/response.utils');
const logger = require('../config/logger');

class AuthController {
    /**
     * POST /auth/login
     * User login
     */
    async login(req, res, next) {
        try {
            const { email, password } = req.body;
            
            const result = await authService.login(
                email,
                password,
                req.ip,
                req.headers['user-agent']
            );

            return successResponse(res, result, 'Login successful');
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /auth/register
     * Register new user (admin only)
     */
    async register(req, res, next) {
        try {
            const userData = req.body;
            const creatorId = req.userId;

            const user = await authService.register(userData, creatorId);

            return createdResponse(res, { user }, 'User registered successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /auth/refresh
     * Refresh access token
     */
    async refreshToken(req, res, next) {
        try {
            const { refreshToken } = req.body;

            const result = await authService.refreshAccessToken(refreshToken);

            return successResponse(res, result, 'Token refreshed successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /auth/logout
     * User logout
     */
    async logout(req, res, next) {
        try {
            await authService.logout(req.userId);

            return successResponse(res, null, 'Logged out successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /auth/change-password
     * Change password
     */
    async changePassword(req, res, next) {
        try {
            const { currentPassword, newPassword } = req.body;

            const result = await authService.changePassword(
                req.userId,
                currentPassword,
                newPassword
            );

            return successResponse(res, result, 'Password changed successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /auth/profile
     * Get user profile
     */
    async getProfile(req, res, next) {
        try {
            const profile = await authService.getProfile(req.userId);

            return successResponse(res, { profile }, 'Profile retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * PUT /auth/profile
     * Update user profile
     */
    async updateProfile(req, res, next) {
        try {
            const updateData = req.body;

            const profile = await authService.updateProfile(req.userId, updateData);

            return successResponse(res, { profile }, 'Profile updated successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /auth/me
     * Get current authenticated user
     */
    async me(req, res, next) {
        try {
            return successResponse(res, {
                user: req.user.toSafeObject()
            }, 'User retrieved successfully');
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuthController();
