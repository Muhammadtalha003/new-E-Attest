/**
 * Blockchain Service
 * 
 * Handles all Hyperledger Fabric blockchain interactions.
 */

const { Gateway, Wallets } = require('fabric-network');
const path = require('path');
const fs = require('fs');
const logger = require('../config/logger');
const { TRANSACTION_TYPES } = require('../config/constants');

class BlockchainService {
    constructor() {
        this.gateway = null;
        this.network = null;
        this.contract = null;
        this.initialized = false;
    }

    /**
     * Initialize connection to Fabric network
     */
    async initialize() {
        if (this.initialized) {
            return;
        }

        try {
            // Load connection profile
            const ccpPath = process.env.FABRIC_CONNECTION_PROFILE || 
                path.resolve(__dirname, '../../blockchain/connection-profile.json');

            if (!fs.existsSync(ccpPath)) {
                logger.warn('Fabric connection profile not found. Blockchain features disabled.');
                return;
            }

            const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

            // Create wallet
            const walletPath = process.env.FABRIC_WALLET_PATH || 
                path.resolve(__dirname, '../../wallet');
            const wallet = await Wallets.newFileSystemWallet(walletPath);

            // Check for admin identity
            const identity = await wallet.get('admin');
            if (!identity) {
                logger.warn('Admin identity not found in wallet. Please enroll admin first.');
                return;
            }

            // Create gateway
            this.gateway = new Gateway();
            await this.gateway.connect(ccp, {
                wallet,
                identity: 'admin',
                discovery: { enabled: true, asLocalhost: true }
            });

            // Get network and contract
            const channelName = process.env.FABRIC_CHANNEL_NAME || 'attestationchannel';
            const chaincodeName = process.env.FABRIC_CHAINCODE_NAME || 'degreecontract';

            this.network = await this.gateway.getNetwork(channelName);
            this.contract = this.network.getContract(chaincodeName);

            this.initialized = true;
            logger.info('Blockchain service initialized successfully');

        } catch (error) {
            logger.error('Failed to initialize blockchain service:', error);
            this.initialized = false;
        }
    }

    /**
     * Check if blockchain is available
     */
    isAvailable() {
        return this.initialized && this.contract !== null;
    }

    /**
     * Register admission on blockchain
     */
    async registerAdmission(data) {
        if (!this.isAvailable()) {
            throw new Error('Blockchain service not available');
        }

        try {
            const result = await this.contract.submitTransaction(
                'RegisterAdmission',
                data.credentialId,
                data.studentRefId,
                data.admissionHash,
                data.universityCode,
                data.universityMSP,
                data.timestamp
            );

            const txId = this.gateway.getOptions().identity + '_' + Date.now();
            
            logger.info('Admission registered on blockchain', {
                credentialId: data.credentialId,
                txId
            });

            return txId;

        } catch (error) {
            logger.error('Failed to register admission on blockchain:', error);
            throw error;
        }
    }

    /**
     * Store academic record hash on blockchain
     */
    async storeAcademicRecord(data) {
        if (!this.isAvailable()) {
            throw new Error('Blockchain service not available');
        }

        try {
            const result = await this.contract.submitTransaction(
                'StoreAcademicRecord',
                data.credentialId,
                data.studentRefId,
                data.academicHash,
                data.cgpa.toString(),
                data.totalCredits.toString(),
                data.validationScore.toString(),
                data.universityCode,
                data.timestamp
            );

            const txId = this.gateway.getOptions().identity + '_' + Date.now();

            logger.info('Academic record stored on blockchain', {
                credentialId: data.credentialId,
                txId
            });

            return txId;

        } catch (error) {
            logger.error('Failed to store academic record on blockchain:', error);
            throw error;
        }
    }

    /**
     * Store HEC verification decision on blockchain
     */
    async storeVerificationDecision(data) {
        if (!this.isAvailable()) {
            throw new Error('Blockchain service not available');
        }

        try {
            const result = await this.contract.submitTransaction(
                'StoreVerificationDecision',
                data.credentialId,
                data.decision,
                data.hecUserId,
                data.admissionHash || '',
                data.academicHash || '',
                data.remarks || data.reason || '',
                data.timestamp
            );

            const txId = this.gateway.getOptions().identity + '_' + Date.now();

            logger.info('Verification decision stored on blockchain', {
                credentialId: data.credentialId,
                decision: data.decision,
                txId
            });

            return txId;

        } catch (error) {
            logger.error('Failed to store verification decision on blockchain:', error);
            throw error;
        }
    }

    /**
     * Revoke credential on blockchain
     */
    async revokeCredential(data) {
        if (!this.isAvailable()) {
            throw new Error('Blockchain service not available');
        }

        try {
            const result = await this.contract.submitTransaction(
                'RevokeCredential',
                data.credentialId,
                data.revokedBy,
                data.reason,
                data.previousStatus,
                data.timestamp
            );

            const txId = this.gateway.getOptions().identity + '_' + Date.now();

            logger.info('Credential revoked on blockchain', {
                credentialId: data.credentialId,
                txId
            });

            return txId;

        } catch (error) {
            logger.error('Failed to revoke credential on blockchain:', error);
            throw error;
        }
    }

    /**
     * Verify credential on blockchain
     */
    async verifyCredential(credentialId) {
        if (!this.isAvailable()) {
            throw new Error('Blockchain service not available');
        }

        try {
            const result = await this.contract.evaluateTransaction(
                'GetCredential',
                credentialId
            );

            const credential = JSON.parse(result.toString());
            
            return {
                exists: true,
                ...credential
            };

        } catch (error) {
            if (error.message.includes('does not exist')) {
                return { exists: false };
            }
            logger.error('Failed to verify credential on blockchain:', error);
            throw error;
        }
    }

    /**
     * Get credential history from blockchain
     */
    async getCredentialHistory(credentialId) {
        if (!this.isAvailable()) {
            throw new Error('Blockchain service not available');
        }

        try {
            const result = await this.contract.evaluateTransaction(
                'GetCredentialHistory',
                credentialId
            );

            return JSON.parse(result.toString());

        } catch (error) {
            logger.error('Failed to get credential history from blockchain:', error);
            throw error;
        }
    }

    /**
     * Get all credentials for a student
     */
    async getStudentCredentials(studentRefId) {
        if (!this.isAvailable()) {
            throw new Error('Blockchain service not available');
        }

        try {
            const result = await this.contract.evaluateTransaction(
                'GetStudentCredentials',
                studentRefId
            );

            return JSON.parse(result.toString());

        } catch (error) {
            logger.error('Failed to get student credentials from blockchain:', error);
            throw error;
        }
    }

    /**
     * Get all credentials for a university
     */
    async getUniversityCredentials(universityCode) {
        if (!this.isAvailable()) {
            throw new Error('Blockchain service not available');
        }

        try {
            const result = await this.contract.evaluateTransaction(
                'GetUniversityCredentials',
                universityCode
            );

            return JSON.parse(result.toString());

        } catch (error) {
            logger.error('Failed to get university credentials from blockchain:', error);
            throw error;
        }
    }

    /**
     * Disconnect from the gateway
     */
    async disconnect() {
        if (this.gateway) {
            await this.gateway.disconnect();
            this.initialized = false;
            logger.info('Disconnected from blockchain network');
        }
    }
}

module.exports = new BlockchainService();
