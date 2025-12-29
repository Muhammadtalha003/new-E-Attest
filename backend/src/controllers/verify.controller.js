/**
 * Verification Controller
 * 
 * Handles public verification endpoints.
 */

const verificationService = require('../services/verification.service');
const { successResponse } = require('../utils/response.utils');

class VerificationController {
    /**
     * GET /verify/:credentialId
     * Public credential verification
     */
    async verifyCredential(req, res, next) {
        try {
            const { credentialId } = req.params;
            
            const requesterInfo = {
                ipAddress: req.ip,
                userAgent: req.headers['user-agent'],
                userId: req.userId || null,
                email: req.body?.email || null,
                organization: req.body?.organization || null,
                purpose: req.body?.purpose || null
            };

            const result = await verificationService.verifyCredential(
                credentialId,
                requesterInfo
            );

            return successResponse(res, result, 
                result.verified ? 'Credential verified successfully' : result.message
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /verify/:credentialId
     * Public verification with requester info
     */
    async verifyWithInfo(req, res, next) {
        try {
            const { credentialId } = req.params;
            const { email, organization, purpose } = req.body;

            const requesterInfo = {
                ipAddress: req.ip,
                userAgent: req.headers['user-agent'],
                userId: req.userId || null,
                email,
                organization,
                purpose
            };

            const result = await verificationService.verifyCredential(
                credentialId,
                requesterInfo
            );

            return successResponse(res, result,
                result.verified ? 'Credential verified successfully' : result.message
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /verify/bulk
     * Bulk verification
     */
    async bulkVerify(req, res, next) {
        try {
            const { credentialIds } = req.body;

            if (!credentialIds || !Array.isArray(credentialIds)) {
                return res.status(400).json({
                    success: false,
                    message: 'credentialIds array is required'
                });
            }

            if (credentialIds.length > 50) {
                return res.status(400).json({
                    success: false,
                    message: 'Maximum 50 credentials can be verified at once'
                });
            }

            const results = await verificationService.bulkVerify(credentialIds);

            return successResponse(res, {
                total: results.length,
                verified: results.filter(r => r.verified).length,
                results
            }, 'Bulk verification completed');
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /verify/:credentialId/blockchain
     * Get blockchain details for credential
     */
    async getBlockchainDetails(req, res, next) {
        try {
            const { credentialId } = req.params;

            const result = await verificationService.getBlockchainDetails(credentialId);

            return successResponse(res, result, 'Blockchain details retrieved successfully');
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new VerificationController();
