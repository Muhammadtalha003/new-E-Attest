/**
 * HEC Controller
 * 
 * Handles HEC (verification authority) endpoints.
 */

const hecService = require('../services/hec.service');
const { successResponse, paginatedResponse } = require('../utils/response.utils');

class HECController {
    /**
     * GET /hec/pending
     * Get pending credentials for verification
     */
    async getPendingCredentials(req, res, next) {
        try {
            const { page, limit, universityId, search } = req.query;

            const result = await hecService.getPendingCredentials({
                page: parseInt(page) || 1,
                limit: parseInt(limit) || 10,
                universityId,
                search
            });

            return paginatedResponse(
                res,
                result.credentials,
                result.pagination,
                'Pending credentials retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /hec/credentials
     * Get all credentials
     */
    async getAllCredentials(req, res, next) {
        try {
            const { page, limit, status, universityId, search, sortBy, sortOrder } = req.query;

            const result = await hecService.getAllCredentials({
                page: parseInt(page) || 1,
                limit: parseInt(limit) || 10,
                status,
                universityId,
                search,
                sortBy,
                sortOrder
            });

            return paginatedResponse(
                res,
                result.credentials,
                result.pagination,
                'Credentials retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /hec/credential/:credentialId
     * Get credential details for verification
     */
    async getCredential(req, res, next) {
        try {
            const { credentialId } = req.params;

            const credential = await hecService.getCredentialForVerification(credentialId);

            return successResponse(res, { credential }, 'Credential retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /hec/approve
     * Approve credential
     */
    async approveCredential(req, res, next) {
        try {
            const { credentialId, remarks } = req.body;
            const hecUserId = req.userId;

            const result = await hecService.approveCredential(
                credentialId,
                hecUserId,
                remarks
            );

            return successResponse(res, result, result.message);
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /hec/reject
     * Reject credential
     */
    async rejectCredential(req, res, next) {
        try {
            const { credentialId, reason } = req.body;
            const hecUserId = req.userId;

            const result = await hecService.rejectCredential(
                credentialId,
                hecUserId,
                reason
            );

            return successResponse(res, result, result.message);
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /hec/revoke
     * Revoke credential
     */
    async revokeCredential(req, res, next) {
        try {
            const { credentialId, reason } = req.body;
            const hecUserId = req.userId;

            const result = await hecService.revokeCredential(
                credentialId,
                hecUserId,
                reason
            );

            return successResponse(res, result, result.message);
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /hec/credential/:credentialId/history
     * Get credential verification history
     */
    async getCredentialHistory(req, res, next) {
        try {
            const { credentialId } = req.params;

            const result = await hecService.getVerificationHistory(credentialId);

            return successResponse(res, result, 'History retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /hec/dashboard
     * Get HEC dashboard statistics
     */
    async getDashboard(req, res, next) {
        try {
            const stats = await hecService.getDashboardStats();

            return successResponse(res, { stats }, 'Dashboard stats retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /hec/bulk-approve
     * Bulk approve credentials
     */
    async bulkApprove(req, res, next) {
        try {
            const { credentialIds, remarks } = req.body;
            const hecUserId = req.userId;

            const results = [];
            const errors = [];

            for (const credentialId of credentialIds) {
                try {
                    const result = await hecService.approveCredential(
                        credentialId,
                        hecUserId,
                        remarks
                    );
                    results.push({
                        credentialId,
                        success: true
                    });
                } catch (error) {
                    errors.push({
                        credentialId,
                        success: false,
                        error: error.message
                    });
                }
            }

            return successResponse(res, {
                processed: results.length + errors.length,
                successful: results.length,
                failed: errors.length,
                results,
                errors
            }, 'Bulk approval completed');
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new HECController();
