/**
 * Admin Routes
 * 
 * Super admin management routes
 */

const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { authorize, ROLES } = require('../middleware/authorize.middleware');
const { organizationValidator, paginationValidator } = require('../middleware/validation.middleware');
const { auditMiddleware } = require('../middleware/audit.middleware');
const { Organization, User, Credential, AuditLog } = require('../models');
const { successResponse, createdResponse, paginatedResponse, errorResponse } = require('../utils/response.utils');
const { Op } = require('sequelize');

// All routes require super admin
router.use(authenticate);
router.use(authorize(ROLES.SUPER_ADMIN));

// ===========================================
// Organization Management
// ===========================================

// Get all organizations
router.get('/organizations', async (req, res, next) => {
    try {
        const { page = 1, limit = 10, type } = req.query;
        const where = type ? { type } : {};

        const { count, rows } = await Organization.findAndCountAll({
            where,
            order: [['createdAt', 'DESC']],
            limit: parseInt(limit),
            offset: (parseInt(page) - 1) * parseInt(limit)
        });

        return paginatedResponse(res, rows, {
            total: count,
            page: parseInt(page),
            limit: parseInt(limit)
        }, 'Organizations retrieved successfully');
    } catch (error) {
        next(error);
    }
});

// Create organization
router.post('/organizations',
    auditMiddleware('CREATE_ORGANIZATION', 'Organization'),
    organizationValidator,
    async (req, res, next) => {
        try {
            const organization = await Organization.create(req.body);
            return createdResponse(res, { organization }, 'Organization created successfully');
        } catch (error) {
            next(error);
        }
    }
);

// Update organization
router.put('/organizations/:id',
    auditMiddleware('UPDATE_ORGANIZATION', 'Organization'),
    async (req, res, next) => {
        try {
            const organization = await Organization.findByPk(req.params.id);
            if (!organization) {
                return errorResponse(res, 'Organization not found', 404);
            }
            await organization.update(req.body);
            return successResponse(res, { organization }, 'Organization updated successfully');
        } catch (error) {
            next(error);
        }
    }
);

// Delete organization
router.delete('/organizations/:id',
    auditMiddleware('DELETE_ORGANIZATION', 'Organization'),
    async (req, res, next) => {
        try {
            const organization = await Organization.findByPk(req.params.id);
            if (!organization) {
                return errorResponse(res, 'Organization not found', 404);
            }
            await organization.destroy();
            return successResponse(res, null, 'Organization deleted successfully');
        } catch (error) {
            next(error);
        }
    }
);

// ===========================================
// User Management
// ===========================================

// Get all users
router.get('/users', paginationValidator, async (req, res, next) => {
    try {
        const { page = 1, limit = 10, role, organizationId, search } = req.query;
        const where = {};

        if (role) where.role = role;
        if (organizationId) where.organizationId = organizationId;
        if (search) {
            where[Op.or] = [
                { firstName: { [Op.iLike]: `%${search}%` } },
                { lastName: { [Op.iLike]: `%${search}%` } },
                { email: { [Op.iLike]: `%${search}%` } }
            ];
        }

        const { count, rows } = await User.findAndCountAll({
            where,
            include: [{
                model: Organization,
                as: 'organization',
                attributes: ['id', 'name', 'code']
            }],
            attributes: { exclude: ['password', 'refreshToken'] },
            order: [['createdAt', 'DESC']],
            limit: parseInt(limit),
            offset: (parseInt(page) - 1) * parseInt(limit)
        });

        return paginatedResponse(res, rows, {
            total: count,
            page: parseInt(page),
            limit: parseInt(limit)
        }, 'Users retrieved successfully');
    } catch (error) {
        next(error);
    }
});

// Update user
router.put('/users/:id',
    auditMiddleware('UPDATE_USER', 'User'),
    async (req, res, next) => {
        try {
            const user = await User.findByPk(req.params.id);
            if (!user) {
                return errorResponse(res, 'User not found', 404);
            }

            const { password, ...updateData } = req.body;
            await user.update(updateData);

            return successResponse(res, { user: user.toSafeObject() }, 'User updated successfully');
        } catch (error) {
            next(error);
        }
    }
);

// Deactivate user
router.post('/users/:id/deactivate',
    auditMiddleware('DEACTIVATE_USER', 'User'),
    async (req, res, next) => {
        try {
            const user = await User.findByPk(req.params.id);
            if (!user) {
                return errorResponse(res, 'User not found', 404);
            }
            await user.update({ isActive: false });
            return successResponse(res, null, 'User deactivated successfully');
        } catch (error) {
            next(error);
        }
    }
);

// Activate user
router.post('/users/:id/activate',
    auditMiddleware('ACTIVATE_USER', 'User'),
    async (req, res, next) => {
        try {
            const user = await User.findByPk(req.params.id);
            if (!user) {
                return errorResponse(res, 'User not found', 404);
            }
            await user.update({ isActive: true });
            return successResponse(res, null, 'User activated successfully');
        } catch (error) {
            next(error);
        }
    }
);

// ===========================================
// Audit Logs
// ===========================================

router.get('/audit-logs', paginationValidator, async (req, res, next) => {
    try {
        const { page = 1, limit = 20, userId, action, entityType, startDate, endDate } = req.query;
        const where = {};

        if (userId) where.userId = userId;
        if (action) where.action = action;
        if (entityType) where.entityType = entityType;
        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate) where.createdAt[Op.gte] = new Date(startDate);
            if (endDate) where.createdAt[Op.lte] = new Date(endDate);
        }

        const { count, rows } = await AuditLog.findAndCountAll({
            where,
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'email', 'firstName', 'lastName']
            }],
            order: [['createdAt', 'DESC']],
            limit: parseInt(limit),
            offset: (parseInt(page) - 1) * parseInt(limit)
        });

        return paginatedResponse(res, rows, {
            total: count,
            page: parseInt(page),
            limit: parseInt(limit)
        }, 'Audit logs retrieved successfully');
    } catch (error) {
        next(error);
    }
});

// ===========================================
// System Statistics
// ===========================================

router.get('/stats', async (req, res, next) => {
    try {
        const stats = {
            users: {
                total: await User.count(),
                byRole: {}
            },
            organizations: {
                total: await Organization.count(),
                universities: await Organization.count({ where: { type: 'university' } }),
                hec: await Organization.count({ where: { type: 'hec' } })
            },
            credentials: {
                total: await Credential.count(),
                pending: await Credential.count({ where: { status: 'pending' } }),
                validated: await Credential.count({ where: { status: 'validated' } }),
                approved: await Credential.count({ where: { status: 'approved' } }),
                rejected: await Credential.count({ where: { status: 'rejected' } }),
                revoked: await Credential.count({ where: { isRevoked: true } })
            }
        };

        // Users by role
        const userRoles = await User.findAll({
            attributes: ['role', [require('sequelize').fn('COUNT', 'id'), 'count']],
            group: ['role']
        });
        userRoles.forEach(r => {
            stats.users.byRole[r.role] = parseInt(r.get('count'));
        });

        return successResponse(res, { stats }, 'System stats retrieved successfully');
    } catch (error) {
        next(error);
    }
});

module.exports = router;
