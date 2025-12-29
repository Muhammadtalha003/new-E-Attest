/**
 * University Routes
 */

const express = require('express');
const router = express.Router();
const universityController = require('../controllers/university.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize, authorizeOrganization, ROLES } = require('../middleware/authorize.middleware');
const { admissionValidator, degreeCompletionValidator, paginationValidator } = require('../middleware/validation.middleware');
const { auditMiddleware } = require('../middleware/audit.middleware');

// All routes require authentication and university role
router.use(authenticate);
router.use(authorize(ROLES.UNIVERSITY_ADMIN, ROLES.SUPER_ADMIN));
router.use(authorizeOrganization('university'));

// Dashboard
router.get('/dashboard', universityController.getDashboard);

// Student management
router.get('/students',
    paginationValidator,
    universityController.getStudents
);

router.get('/student/:studentRefId',
    universityController.fetchStudentFromERP
);

router.get('/student/:studentRefId/academic',
    universityController.fetchAcademicRecord
);

// Admission registration
router.post('/admission',
    auditMiddleware('ADMISSION_REGISTRATION', 'Credential'),
    admissionValidator,
    universityController.registerAdmission
);

router.post('/bulk-admission',
    auditMiddleware('BULK_ADMISSION_REGISTRATION', 'Credential'),
    universityController.bulkRegisterAdmission
);

// Degree completion
router.post('/degree',
    auditMiddleware('DEGREE_COMPLETION', 'Credential'),
    degreeCompletionValidator,
    universityController.processDegreeCompletion
);

router.post('/bulk-degree',
    auditMiddleware('BULK_DEGREE_COMPLETION', 'Credential'),
    universityController.bulkProcessDegree
);

// Credential management
router.get('/credential/:credentialId',
    universityController.getCredential
);

module.exports = router;
