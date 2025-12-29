/**
 * University Controller
 * 
 * Handles university admin endpoints.
 */

const universityService = require('../services/university.service');
const { successResponse, createdResponse, errorResponse, paginatedResponse } = require('../utils/response.utils');
const logger = require('../config/logger');

class UniversityController {
    /**
     * POST /university/admission
     * Register student admission
     */
    async registerAdmission(req, res, next) {
        try {
            const { studentRefId } = req.body;
            const universityId = req.user.organizationId;
            const userId = req.userId;

            const result = await universityService.registerAdmission(
                studentRefId,
                universityId,
                userId
            );

            return createdResponse(res, result, 'Admission registered successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /university/degree
     * Process degree completion
     */
    async processDegreeCompletion(req, res, next) {
        try {
            const { studentRefId, graduationDate } = req.body;
            const universityId = req.user.organizationId;
            const userId = req.userId;

            const result = await universityService.processDegreeCompletion(
                studentRefId,
                universityId,
                userId,
                graduationDate
            );

            return successResponse(res, result, result.message);
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /university/students
     * Get university students
     */
    async getStudents(req, res, next) {
        try {
            const universityId = req.user.organizationId;
            const { page, limit, status, search } = req.query;

            const result = await universityService.getStudents(universityId, {
                page: parseInt(page) || 1,
                limit: parseInt(limit) || 10,
                status,
                search
            });

            return paginatedResponse(
                res,
                result.credentials,
                { ...result.pagination, page: result.pagination.page, limit: result.pagination.limit, total: result.pagination.total },
                'Students retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /university/credential/:credentialId
     * Get credential details
     */
    async getCredential(req, res, next) {
        try {
            const { credentialId } = req.params;
            const universityId = req.user.organizationId;

            const credential = await universityService.getCredentialDetails(
                credentialId,
                universityId
            );

            return successResponse(res, { credential }, 'Credential retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /university/student/:studentRefId
     * Fetch student data from ERP
     */
    async fetchStudentFromERP(req, res, next) {
        try {
            const { studentRefId } = req.params;
            const universityId = req.user.organizationId;

            const result = await universityService.fetchStudentFromERP(
                studentRefId,
                universityId
            );

            return successResponse(res, result, 'Student data retrieved from ERP');
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /university/student/:studentRefId/academic
     * Fetch academic record from ERP
     */
    async fetchAcademicRecord(req, res, next) {
        try {
            const { studentRefId } = req.params;

            const result = await universityService.fetchAcademicRecordFromERP(studentRefId);

            return successResponse(res, result, 'Academic record retrieved from ERP');
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /university/dashboard
     * Get dashboard statistics
     */
    async getDashboard(req, res, next) {
        try {
            const universityId = req.user.organizationId;

            const stats = await universityService.getDashboardStats(universityId);

            return successResponse(res, { stats }, 'Dashboard stats retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /university/bulk-admission
     * Register multiple admissions
     */
    async bulkRegisterAdmission(req, res, next) {
        try {
            const { studentRefIds } = req.body;
            const universityId = req.user.organizationId;
            const userId = req.userId;

            const results = [];
            const errors = [];

            for (const studentRefId of studentRefIds) {
                try {
                    const result = await universityService.registerAdmission(
                        studentRefId,
                        universityId,
                        userId
                    );
                    results.push({
                        studentRefId,
                        success: true,
                        credentialId: result.credential.credentialId
                    });
                } catch (error) {
                    errors.push({
                        studentRefId,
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
            }, 'Bulk admission processing completed');
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /university/bulk-degree
     * Process multiple degree completions
     */
    async bulkProcessDegree(req, res, next) {
        try {
            const { studentRefIds, graduationDate } = req.body;
            const universityId = req.user.organizationId;
            const userId = req.userId;

            const results = [];
            const errors = [];

            for (const studentRefId of studentRefIds) {
                try {
                    const result = await universityService.processDegreeCompletion(
                        studentRefId,
                        universityId,
                        userId,
                        graduationDate
                    );
                    results.push({
                        studentRefId,
                        success: result.success,
                        credentialId: result.credential?.credentialId,
                        message: result.message
                    });
                } catch (error) {
                    errors.push({
                        studentRefId,
                        success: false,
                        error: error.message
                    });
                }
            }

            return successResponse(res, {
                processed: results.length + errors.length,
                successful: results.filter(r => r.success).length,
                failed: results.filter(r => !r.success).length + errors.length,
                results,
                errors
            }, 'Bulk degree processing completed');
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new UniversityController();
