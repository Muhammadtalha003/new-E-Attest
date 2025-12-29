/**
 * Academic Validation Utility
 * 
 * Validates academic records against program requirements.
 */

const { VALIDATION_REQUIREMENTS, DEGREE_TYPES } = require('../config/constants');
const logger = require('../config/logger');

/**
 * Validate academic record against program requirements
 * @param {Object} academicRecord - Student's academic record
 * @param {Object} programRequirements - Program requirements
 * @returns {Object} - Validation result
 */
const validateAcademicRecord = (academicRecord, programRequirements) => {
    const validationResult = {
        isValid: true,
        passed: [],
        failed: [],
        warnings: [],
        details: {}
    };

    // 1. Validate Credit Hours
    const creditHoursResult = validateCreditHours(
        academicRecord.totalCreditHours,
        programRequirements.requiredCredits,
        academicRecord.degreeType
    );
    
    if (creditHoursResult.passed) {
        validationResult.passed.push(creditHoursResult);
    } else {
        validationResult.failed.push(creditHoursResult);
        validationResult.isValid = false;
    }
    validationResult.details.creditHours = creditHoursResult;

    // 2. Validate Core Courses
    const coreCoursesResult = validateCoreCourses(
        academicRecord.coreCoursesCompleted,
        programRequirements.requiredCoreCourses
    );
    
    if (coreCoursesResult.passed) {
        validationResult.passed.push(coreCoursesResult);
    } else {
        validationResult.failed.push(coreCoursesResult);
        validationResult.isValid = false;
    }
    validationResult.details.coreCourses = coreCoursesResult;

    // 3. Validate Electives
    const electivesResult = validateElectives(
        academicRecord.electivesCompleted,
        programRequirements.requiredElectives
    );
    
    if (electivesResult.passed) {
        validationResult.passed.push(electivesResult);
    } else {
        validationResult.failed.push(electivesResult);
        validationResult.isValid = false;
    }
    validationResult.details.electives = electivesResult;

    // 4. Validate CGPA
    const cgpaResult = validateCGPA(academicRecord.cgpa);
    
    if (cgpaResult.passed) {
        validationResult.passed.push(cgpaResult);
    } else {
        validationResult.failed.push(cgpaResult);
        validationResult.isValid = false;
    }
    validationResult.details.cgpa = cgpaResult;

    // 5. Validate No Failed Courses (all courses passed)
    const coursesPassedResult = validateCoursesCompleted(
        academicRecord.coursesCompleted,
        academicRecord.coursesFailed || 0
    );
    
    if (coursesPassedResult.passed) {
        validationResult.passed.push(coursesPassedResult);
    } else {
        validationResult.warnings.push(coursesPassedResult);
    }
    validationResult.details.coursesPassed = coursesPassedResult;

    // 6. Validate Duration
    const durationResult = validateStudyDuration(
        academicRecord.admissionDate,
        academicRecord.graduationDate,
        academicRecord.degreeType
    );
    
    if (durationResult.passed) {
        validationResult.passed.push(durationResult);
    } else {
        validationResult.warnings.push(durationResult);
    }
    validationResult.details.duration = durationResult;

    // Calculate overall validation score
    validationResult.score = calculateValidationScore(validationResult);
    validationResult.summary = generateValidationSummary(validationResult);

    logger.info('Academic validation completed', {
        studentId: academicRecord.studentId,
        isValid: validationResult.isValid,
        score: validationResult.score
    });

    return validationResult;
};

/**
 * Validate credit hours
 */
const validateCreditHours = (completed, required, degreeType) => {
    const minRequired = required || VALIDATION_REQUIREMENTS.MIN_CREDIT_HOURS[degreeType] || 120;
    
    return {
        criterion: 'Credit Hours',
        passed: completed >= minRequired,
        required: minRequired,
        completed: completed,
        difference: completed - minRequired,
        message: completed >= minRequired 
            ? `Credit hours requirement met (${completed}/${minRequired})`
            : `Insufficient credit hours (${completed}/${minRequired})`
    };
};

/**
 * Validate core courses
 */
const validateCoreCourses = (completed, required) => {
    return {
        criterion: 'Core Courses',
        passed: completed >= required,
        required: required,
        completed: completed,
        difference: completed - required,
        message: completed >= required
            ? `Core courses requirement met (${completed}/${required})`
            : `Insufficient core courses (${completed}/${required})`
    };
};

/**
 * Validate electives
 */
const validateElectives = (completed, required) => {
    return {
        criterion: 'Elective Courses',
        passed: completed >= required,
        required: required,
        completed: completed,
        difference: completed - required,
        message: completed >= required
            ? `Elective courses requirement met (${completed}/${required})`
            : `Insufficient elective courses (${completed}/${required})`
    };
};

/**
 * Validate CGPA
 */
const validateCGPA = (cgpa) => {
    const minCGPA = VALIDATION_REQUIREMENTS.MIN_CGPA;
    const numericCGPA = parseFloat(cgpa);
    
    return {
        criterion: 'CGPA',
        passed: numericCGPA >= minCGPA,
        required: minCGPA,
        achieved: numericCGPA,
        message: numericCGPA >= minCGPA
            ? `CGPA requirement met (${numericCGPA.toFixed(2)}>=${minCGPA})`
            : `CGPA below minimum requirement (${numericCGPA.toFixed(2)}<${minCGPA})`
    };
};

/**
 * Validate all courses completed (check for pending fails)
 */
const validateCoursesCompleted = (completed, failed) => {
    return {
        criterion: 'Courses Completed',
        passed: failed === 0,
        coursesCompleted: completed,
        coursesFailed: failed,
        message: failed === 0
            ? `All courses completed successfully (${completed} courses)`
            : `${failed} course(s) failed - requires remediation`
    };
};

/**
 * Validate study duration
 */
const validateStudyDuration = (admissionDate, graduationDate, degreeType) => {
    const maxYears = {
        bachelors: 6,
        masters: 4,
        phd: 8,
        diploma: 3,
        certificate: 2
    };

    const admission = new Date(admissionDate);
    const graduation = new Date(graduationDate);
    const years = (graduation - admission) / (365.25 * 24 * 60 * 60 * 1000);
    const maxAllowed = maxYears[degreeType] || 6;

    return {
        criterion: 'Study Duration',
        passed: years <= maxAllowed,
        yearsSpent: years.toFixed(1),
        maxAllowed: maxAllowed,
        message: years <= maxAllowed
            ? `Completed within allowed duration (${years.toFixed(1)} years)`
            : `Duration exceeded maximum allowed (${years.toFixed(1)}/${maxAllowed} years)`
    };
};

/**
 * Calculate validation score (0-100)
 */
const calculateValidationScore = (result) => {
    const totalCriteria = result.passed.length + result.failed.length;
    if (totalCriteria === 0) return 0;
    
    const passedWeight = result.passed.length;
    const score = (passedWeight / totalCriteria) * 100;
    
    // Deduct for warnings
    const warningDeduction = result.warnings.length * 5;
    
    return Math.max(0, Math.round(score - warningDeduction));
};

/**
 * Generate validation summary
 */
const generateValidationSummary = (result) => {
    if (result.isValid) {
        return `Academic validation PASSED. ${result.passed.length} criteria met. Score: ${result.score}/100`;
    } else {
        const failedCriteria = result.failed.map(f => f.criterion).join(', ');
        return `Academic validation FAILED. Failed criteria: ${failedCriteria}. Score: ${result.score}/100`;
    }
};

module.exports = {
    validateAcademicRecord,
    validateCreditHours,
    validateCoreCourses,
    validateElectives,
    validateCGPA,
    validateCoursesCompleted,
    validateStudyDuration
};
