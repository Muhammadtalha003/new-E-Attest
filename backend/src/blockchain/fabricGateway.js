/**
 * Fabric Gateway Initialization
 * 
 * Initializes connection to Hyperledger Fabric network.
 */

const blockchainService = require('../services/blockchain.service');
const logger = require('../config/logger');

/**
 * Initialize Fabric Gateway
 */
async function initializeFabricGateway() {
    try {
        await blockchainService.initialize();
        
        if (blockchainService.isAvailable()) {
            logger.info('Hyperledger Fabric gateway ready');
            return true;
        } else {
            logger.warn('Hyperledger Fabric gateway not available - running in offline mode');
            return false;
        }
    } catch (error) {
        logger.error('Failed to initialize Fabric gateway:', error);
        return false;
    }
}

/**
 * Get blockchain service instance
 */
function getBlockchainService() {
    return blockchainService;
}

/**
 * Check if blockchain is connected
 */
function isBlockchainConnected() {
    return blockchainService.isAvailable();
}

module.exports = {
    initializeFabricGateway,
    getBlockchainService,
    isBlockchainConnected
};
