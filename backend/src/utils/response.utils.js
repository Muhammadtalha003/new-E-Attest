/**
 * Response Helpers
 * 
 * Standardized API response formatting.
 */

/**
 * Success response
 */
const successResponse = (res, data = null, message = 'Success', statusCode = 200) => {
    const response = {
        success: true,
        message
    };

    if (data !== null) {
        response.data = data;
    }

    return res.status(statusCode).json(response);
};

/**
 * Created response (201)
 */
const createdResponse = (res, data, message = 'Created successfully') => {
    return successResponse(res, data, message, 201);
};

/**
 * Error response
 */
const errorResponse = (res, message = 'An error occurred', statusCode = 500, errorCode = null, details = null) => {
    const response = {
        success: false,
        message
    };

    if (errorCode) {
        response.error = errorCode;
    }

    if (details) {
        response.details = details;
    }

    return res.status(statusCode).json(response);
};

/**
 * Not found response
 */
const notFoundResponse = (res, message = 'Resource not found') => {
    return errorResponse(res, message, 404, 'NOT_FOUND');
};

/**
 * Unauthorized response
 */
const unauthorizedResponse = (res, message = 'Unauthorized access') => {
    return errorResponse(res, message, 401, 'UNAUTHORIZED');
};

/**
 * Forbidden response
 */
const forbiddenResponse = (res, message = 'Access forbidden') => {
    return errorResponse(res, message, 403, 'FORBIDDEN');
};

/**
 * Validation error response
 */
const validationErrorResponse = (res, errors, message = 'Validation failed') => {
    return errorResponse(res, message, 400, 'VALIDATION_ERROR', errors);
};

/**
 * Paginated response
 */
const paginatedResponse = (res, data, pagination, message = 'Success') => {
    return res.status(200).json({
        success: true,
        message,
        data,
        pagination: {
            currentPage: pagination.page,
            totalPages: Math.ceil(pagination.total / pagination.limit),
            totalItems: pagination.total,
            itemsPerPage: pagination.limit,
            hasNext: pagination.page * pagination.limit < pagination.total,
            hasPrev: pagination.page > 1
        }
    });
};

module.exports = {
    successResponse,
    createdResponse,
    errorResponse,
    notFoundResponse,
    unauthorizedResponse,
    forbiddenResponse,
    validationErrorResponse,
    paginatedResponse
};
