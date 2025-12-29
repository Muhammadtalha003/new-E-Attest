/**
 * Student Controller
 * 
 * Handles student endpoints.
 */

const studentService = require('../services/student.service');
const { successResponse } = require('../utils/response.utils');

class StudentController {
    /**
     * GET /student/credentials
     * Get student's credentials
     */
    async getCredentials(req, res, next) {
        try {
            const credentials = await studentService.getCredentials(req.userId);

            return successResponse(res, { credentials }, 'Credentials retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /student/credential/:credentialId
     * Get credential details
     */
    async getCredentialDetails(req, res, next) {
        try {
            const { credentialId } = req.params;

            const credential = await studentService.getCredentialDetails(
                req.userId,
                credentialId
            );

            return successResponse(res, { credential }, 'Credential retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /student/credential/:credentialId/qr
     * Get QR code for credential
     */
    async getQRCode(req, res, next) {
        try {
            const { credentialId } = req.params;

            const result = await studentService.getQRCode(req.userId, credentialId);

            return successResponse(res, result, 'QR code generated successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /student/credential/:credentialId/share
     * Get shareable link for credential
     */
    async getShareLink(req, res, next) {
        try {
            const { credentialId } = req.params;

            const result = await studentService.generateShareLink(
                req.userId,
                credentialId
            );

            return successResponse(res, result, 'Share link generated successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /student/credential/:credentialId/verifications
     * Get verification history for credential
     */
    async getVerificationHistory(req, res, next) {
        try {
            const { credentialId } = req.params;

            const result = await studentService.getVerificationHistory(
                req.userId,
                credentialId
            );

            return successResponse(res, result, 'Verification history retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /student/dashboard
     * Get student dashboard stats
     */
    async getDashboard(req, res, next) {
        try {
            const stats = await studentService.getDashboardStats(req.userId);

            return successResponse(res, { stats }, 'Dashboard stats retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /student/profile
     * Get student profile with credentials
     */
    async getProfile(req, res, next) {
        try {
            const result = await studentService.getProfile(req.userId);

            return successResponse(res, result, 'Profile retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /student/credential/:credentialId/certificate
     * Get certificate data for download
     */
    async getCertificate(req, res, next) {
        try {
            const { credentialId } = req.params;

            const result = await studentService.getCertificateData(
                req.userId,
                credentialId
            );

            return successResponse(res, result, 'Certificate data retrieved successfully');
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new StudentController();
