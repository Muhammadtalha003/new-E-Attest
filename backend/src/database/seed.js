/**
 * Database Seeder
 * 
 * Seeds initial data for development and testing.
 */

const { sequelize } = require('../models');
const { User, Organization, Credential } = require('../models');
const { ROLES, DEGREE_TYPES, CREDENTIAL_STATUS } = require('../config/constants');
const { hashAdmissionData, hashAcademicRecord, generateCredentialId } = require('../utils/hash.utils');

async function seedDatabase() {
    try {
        console.log('🌱 Starting database seeding...');

        // Sync database
        await sequelize.sync({ force: true });
        console.log('✅ Database synchronized');

        // ===========================================
        // Create Organizations
        // ===========================================

        const hec = await Organization.create({
            name: 'Higher Education Commission',
            code: 'HEC',
            type: 'hec',
            mspId: 'HECMSP',
            address: 'Sector H-9, Islamabad',
            city: 'Islamabad',
            country: 'Pakistan',
            contactEmail: 'info@hec.gov.pk',
            contactPhone: '+92-51-9040000',
            website: 'https://www.hec.gov.pk'
        });

        const university1 = await Organization.create({
            name: 'National University of Sciences and Technology',
            code: 'NUST',
            type: 'university',
            mspId: 'NUSTMSP',
            address: 'H-12 Sector',
            city: 'Islamabad',
            country: 'Pakistan',
            contactEmail: 'info@nust.edu.pk',
            contactPhone: '+92-51-9085100',
            website: 'https://nust.edu.pk'
        });

        const university2 = await Organization.create({
            name: 'COMSATS University Islamabad',
            code: 'CUI',
            type: 'university',
            mspId: 'CUIMSP',
            address: 'Park Road, Chak Shahzad',
            city: 'Islamabad',
            country: 'Pakistan',
            contactEmail: 'info@comsats.edu.pk',
            contactPhone: '+92-51-9247000',
            website: 'https://www.comsats.edu.pk'
        });

        console.log('✅ Organizations created');

        // ===========================================
        // Create Users
        // ===========================================

        // Super Admin
        const superAdmin = await User.create({
            email: 'admin@e-attestation.pk',
            password: 'Admin@123',
            firstName: 'System',
            lastName: 'Administrator',
            role: ROLES.SUPER_ADMIN,
            isActive: true,
            isEmailVerified: true
        });

        // HEC Users
        const hecVerifier1 = await User.create({
            email: 'verifier1@hec.gov.pk',
            password: 'Hec@123',
            firstName: 'Ahmad',
            lastName: 'Khan',
            role: ROLES.HEC_VERIFIER,
            organizationId: hec.id,
            isActive: true,
            isEmailVerified: true
        });

        const hecVerifier2 = await User.create({
            email: 'verifier2@hec.gov.pk',
            password: 'Hec@123',
            firstName: 'Fatima',
            lastName: 'Ali',
            role: ROLES.HEC_VERIFIER,
            organizationId: hec.id,
            isActive: true,
            isEmailVerified: true
        });

        // University Admins
        const nustAdmin = await User.create({
            email: 'admin@nust.edu.pk',
            password: 'Nust@123',
            firstName: 'Muhammad',
            lastName: 'Imran',
            role: ROLES.UNIVERSITY_ADMIN,
            organizationId: university1.id,
            isActive: true,
            isEmailVerified: true
        });

        const cuiAdmin = await User.create({
            email: 'admin@comsats.edu.pk',
            password: 'Cui@123',
            firstName: 'Sara',
            lastName: 'Ahmed',
            role: ROLES.UNIVERSITY_ADMIN,
            organizationId: university2.id,
            isActive: true,
            isEmailVerified: true
        });

        // Students
        const student1 = await User.create({
            email: 'ali.hassan@nust.edu.pk',
            password: 'Student@123',
            firstName: 'Ali',
            lastName: 'Hassan',
            role: ROLES.STUDENT,
            organizationId: university1.id,
            studentRefId: 'NUST-2020-CS-001',
            isActive: true,
            isEmailVerified: true
        });

        const student2 = await User.create({
            email: 'ayesha.khan@nust.edu.pk',
            password: 'Student@123',
            firstName: 'Ayesha',
            lastName: 'Khan',
            role: ROLES.STUDENT,
            organizationId: university1.id,
            studentRefId: 'NUST-2020-CS-002',
            isActive: true,
            isEmailVerified: true
        });

        const student3 = await User.create({
            email: 'usman.malik@comsats.edu.pk',
            password: 'Student@123',
            firstName: 'Usman',
            lastName: 'Malik',
            role: ROLES.STUDENT,
            organizationId: university2.id,
            studentRefId: 'CUI-2019-SE-015',
            isActive: true,
            isEmailVerified: true
        });

        console.log('✅ Users created');

        // ===========================================
        // Create Sample Credentials
        // ===========================================

        // Credential 1 - Approved
        const cred1Id = generateCredentialId('NUST', 'NUST-2020-CS-001', 'bachelors');
        const admissionData1 = {
            studentId: 'NUST-2020-CS-001',
            firstName: 'Ali',
            lastName: 'Hassan',
            cnic: '12345-6789012-3',
            dateOfBirth: '2000-05-15',
            fatherName: 'Muhammad Hassan',
            admissionDate: '2020-09-01',
            programId: 1,
            departmentId: 1,
            universityCode: 'NUST'
        };
        const academicData1 = {
            studentId: 'NUST-2020-CS-001',
            programId: 1,
            degreeType: 'bachelors',
            degreeName: 'Bachelor of Science in Computer Science',
            major: 'Computer Science',
            admissionDate: '2020-09-01',
            graduationDate: '2024-06-30',
            cgpa: 3.75,
            totalCreditHours: 136,
            coursesCompleted: 45,
            coreCoursesCompleted: 30,
            electivesCompleted: 10,
            universityCode: 'NUST'
        };

        const credential1 = await Credential.create({
            credentialId: cred1Id,
            studentId: student1.id,
            universityId: university1.id,
            studentRefId: 'NUST-2020-CS-001',
            degreeType: DEGREE_TYPES.BACHELORS,
            degreeName: 'Bachelor of Science in Computer Science',
            major: 'Computer Science',
            admissionDate: new Date('2020-09-01'),
            graduationDate: new Date('2024-06-30'),
            cgpa: 3.75,
            totalCreditHours: 136,
            admissionHash: hashAdmissionData(admissionData1),
            academicHash: hashAcademicRecord(academicData1),
            admissionTxId: 'tx_admission_001',
            academicTxId: 'tx_academic_001',
            verificationTxId: 'tx_verification_001',
            status: CREDENTIAL_STATUS.APPROVED,
            validationStatus: 'passed',
            validationDetails: {
                isValid: true,
                score: 95,
                passed: [
                    { criterion: 'Credit Hours', passed: true },
                    { criterion: 'Core Courses', passed: true },
                    { criterion: 'CGPA', passed: true }
                ]
            },
            hecVerifiedBy: hecVerifier1.id,
            hecVerifiedAt: new Date(),
            hecRemarks: 'All requirements verified. Credential approved.'
        });

        // Credential 2 - Pending HEC verification
        const cred2Id = generateCredentialId('NUST', 'NUST-2020-CS-002', 'bachelors');
        const credential2 = await Credential.create({
            credentialId: cred2Id,
            studentId: student2.id,
            universityId: university1.id,
            studentRefId: 'NUST-2020-CS-002',
            degreeType: DEGREE_TYPES.BACHELORS,
            degreeName: 'Bachelor of Science in Computer Science',
            major: 'Computer Science',
            admissionDate: new Date('2020-09-01'),
            graduationDate: new Date('2024-06-30'),
            cgpa: 3.45,
            totalCreditHours: 132,
            admissionHash: hashAdmissionData({
                ...admissionData1,
                studentId: 'NUST-2020-CS-002',
                firstName: 'Ayesha',
                lastName: 'Khan',
                cnic: '12345-9876543-2'
            }),
            academicHash: hashAcademicRecord({
                ...academicData1,
                studentId: 'NUST-2020-CS-002',
                cgpa: 3.45,
                totalCreditHours: 132
            }),
            admissionTxId: 'tx_admission_002',
            academicTxId: 'tx_academic_002',
            status: CREDENTIAL_STATUS.VALIDATED,
            validationStatus: 'passed',
            validationDetails: {
                isValid: true,
                score: 90
            }
        });

        // Credential 3 - Pending validation
        const cred3Id = generateCredentialId('CUI', 'CUI-2019-SE-015', 'bachelors');
        const credential3 = await Credential.create({
            credentialId: cred3Id,
            studentId: student3.id,
            universityId: university2.id,
            studentRefId: 'CUI-2019-SE-015',
            degreeType: DEGREE_TYPES.BACHELORS,
            degreeName: 'Bachelor of Science in Software Engineering',
            major: 'Software Engineering',
            admissionDate: new Date('2019-09-01'),
            admissionHash: hashAdmissionData({
                studentId: 'CUI-2019-SE-015',
                firstName: 'Usman',
                lastName: 'Malik',
                cnic: '11111-2222222-3',
                dateOfBirth: '1999-03-20',
                fatherName: 'Tariq Malik',
                admissionDate: '2019-09-01',
                programId: 2,
                departmentId: 2,
                universityCode: 'CUI'
            }),
            admissionTxId: 'tx_admission_003',
            status: CREDENTIAL_STATUS.PENDING
        });

        console.log('✅ Credentials created');

        console.log('\n📊 Seeding Summary:');
        console.log('-------------------');
        console.log(`Organizations: 3 (1 HEC, 2 Universities)`);
        console.log(`Users: 7 (1 Admin, 2 HEC, 2 Univ Admin, 2 Students)`);
        console.log(`Credentials: 3 (1 Approved, 1 Pending HEC, 1 Pending Validation)`);

        console.log('\n🔐 Login Credentials:');
        console.log('---------------------');
        console.log('Super Admin: admin@e-attestation.pk / Admin@123');
        console.log('HEC Verifier: verifier1@hec.gov.pk / Hec@123');
        console.log('NUST Admin: admin@nust.edu.pk / Nust@123');
        console.log('CUI Admin: admin@comsats.edu.pk / Cui@123');
        console.log('Student 1: ali.hassan@nust.edu.pk / Student@123');
        console.log('Student 2: ayesha.khan@nust.edu.pk / Student@123');

        console.log('\n✅ Database seeding completed successfully!');

    } catch (error) {
        console.error('❌ Seeding failed:', error);
        throw error;
    }
}

// Run if called directly
if (require.main === module) {
    require('dotenv').config();
    seedDatabase()
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
}

module.exports = seedDatabase;
