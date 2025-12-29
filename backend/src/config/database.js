/**
 * Database Configuration
 * 
 * Configures connections for:
 * 1. Main application database (e_attestation)
 * 2. University ERP database (read-only)
 */

const { Sequelize } = require('sequelize');
const logger = require('./logger');

// ===========================================
// Main Application Database
// ===========================================

const sequelize = new Sequelize(
    process.env.DB_NAME || 'e_attestation',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || 'postgres',
    {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT) || 5432,
        dialect: process.env.DB_DIALECT || 'postgres',
        logging: (msg) => logger.debug(msg),
        pool: {
            max: 10,
            min: 0,
            acquire: 30000,
            idle: 10000
        },
        define: {
            timestamps: true,
            underscored: true,
            freezeTableName: true
        }
    }
);

// ===========================================
// University ERP Database (Read-Only)
// ===========================================

const universityDB = new Sequelize(
    process.env.UNIV_DB_NAME || 'university_erp',
    process.env.UNIV_DB_USER || 'readonly_user',
    process.env.UNIV_DB_PASSWORD || 'readonly_password',
    {
        host: process.env.UNIV_DB_HOST || 'localhost',
        port: parseInt(process.env.UNIV_DB_PORT) || 5432,
        dialect: process.env.UNIV_DB_DIALECT || 'postgres',
        logging: (msg) => logger.debug(msg),
        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000
        },
        define: {
            timestamps: false,
            freezeTableName: true
        },
        // Read-only settings
        dialectOptions: {
            application_name: 'e-attestation-readonly'
        }
    }
);

module.exports = {
    sequelize,
    universityDB
};
