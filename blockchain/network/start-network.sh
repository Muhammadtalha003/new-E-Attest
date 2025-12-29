#!/bin/bash

# ===========================================
# E-Attestation Blockchain Network Startup Script
# ===========================================

set -e

echo "🚀 Starting E-Attestation Blockchain Network..."

# Check prerequisites
command -v docker >/dev/null 2>&1 || { echo "Docker is required but not installed. Aborting."; exit 1; }
command -v docker-compose >/dev/null 2>&1 || { echo "Docker Compose is required but not installed. Aborting."; exit 1; }

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Set environment variables
export COMPOSE_PROJECT_NAME=attestation
export IMAGE_TAG=2.4
export CA_IMAGE_TAG=1.5

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

print_step() {
    echo -e "${GREEN}==>${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}Warning:${NC} $1"
}

print_error() {
    echo -e "${RED}Error:${NC} $1"
}

# Clean up any previous network
cleanup() {
    print_step "Cleaning up previous network..."
    docker-compose -f docker-compose.yaml down --volumes --remove-orphans 2>/dev/null || true
    docker volume prune -f 2>/dev/null || true
    rm -rf organizations/peerOrganizations
    rm -rf organizations/ordererOrganizations
    rm -rf channel-artifacts/*
    rm -rf ../backend/wallet/*
}

# Generate crypto materials
generate_crypto() {
    print_step "Generating crypto materials..."
    
    # Generate crypto material using cryptogen
    docker run --rm -v "$SCRIPT_DIR:/config" \
        hyperledger/fabric-tools:$IMAGE_TAG \
        cryptogen generate --config=/config/crypto-config.yaml --output=/config/organizations
    
    echo "Crypto materials generated successfully"
}

# Generate channel artifacts
generate_channel_artifacts() {
    print_step "Generating channel artifacts..."
    
    mkdir -p channel-artifacts
    
    # Generate genesis block
    docker run --rm -v "$SCRIPT_DIR:/config" \
        -e FABRIC_CFG_PATH=/config \
        hyperledger/fabric-tools:$IMAGE_TAG \
        configtxgen -profile AttestationOrdererGenesis -channelID system-channel -outputBlock /config/channel-artifacts/genesis.block
    
    # Generate channel creation transaction
    docker run --rm -v "$SCRIPT_DIR:/config" \
        -e FABRIC_CFG_PATH=/config \
        hyperledger/fabric-tools:$IMAGE_TAG \
        configtxgen -profile AttestationChannel -outputCreateChannelTx /config/channel-artifacts/channel.tx -channelID attestationchannel
    
    # Generate anchor peer updates
    docker run --rm -v "$SCRIPT_DIR:/config" \
        -e FABRIC_CFG_PATH=/config \
        hyperledger/fabric-tools:$IMAGE_TAG \
        configtxgen -profile AttestationChannel -outputAnchorPeersUpdate /config/channel-artifacts/UniversityMSPanchors.tx -channelID attestationchannel -asOrg UniversityMSP
    
    docker run --rm -v "$SCRIPT_DIR:/config" \
        -e FABRIC_CFG_PATH=/config \
        hyperledger/fabric-tools:$IMAGE_TAG \
        configtxgen -profile AttestationChannel -outputAnchorPeersUpdate /config/channel-artifacts/HECMSPanchors.tx -channelID attestationchannel -asOrg HECMSP
    
    echo "Channel artifacts generated successfully"
}

# Start the network
start_network() {
    print_step "Starting Docker containers..."
    docker-compose -f docker-compose.yaml up -d
    
    # Wait for containers to be ready
    echo "Waiting for containers to be ready..."
    sleep 10
}

# Create and join channel
create_channel() {
    print_step "Creating channel..."
    
    docker exec cli peer channel create -o orderer.attestation.com:7050 \
        -c attestationchannel \
        -f /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/channel.tx \
        --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/attestation.com/orderers/orderer.attestation.com/msp/tlscacerts/tlsca.attestation.com-cert.pem
    
    print_step "Joining University peer to channel..."
    docker exec cli peer channel join -b attestationchannel.block
    
    print_step "Joining HEC peer to channel..."
    docker exec -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/hec.attestation.com/users/Admin@hec.attestation.com/msp \
        -e CORE_PEER_ADDRESS=peer0.hec.attestation.com:9051 \
        -e CORE_PEER_LOCALMSPID=HECMSP \
        -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/hec.attestation.com/peers/peer0.hec.attestation.com/tls/ca.crt \
        cli peer channel join -b attestationchannel.block
    
    echo "Channel created and peers joined successfully"
}

# Update anchor peers
update_anchor_peers() {
    print_step "Updating anchor peers..."
    
    # University anchor peer
    docker exec cli peer channel update -o orderer.attestation.com:7050 \
        -c attestationchannel \
        -f /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/UniversityMSPanchors.tx \
        --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/attestation.com/orderers/orderer.attestation.com/msp/tlscacerts/tlsca.attestation.com-cert.pem
    
    # HEC anchor peer
    docker exec -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/hec.attestation.com/users/Admin@hec.attestation.com/msp \
        -e CORE_PEER_ADDRESS=peer0.hec.attestation.com:9051 \
        -e CORE_PEER_LOCALMSPID=HECMSP \
        -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/hec.attestation.com/peers/peer0.hec.attestation.com/tls/ca.crt \
        cli peer channel update -o orderer.attestation.com:7050 \
        -c attestationchannel \
        -f /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/HECMSPanchors.tx \
        --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/attestation.com/orderers/orderer.attestation.com/msp/tlscacerts/tlsca.attestation.com-cert.pem
    
    echo "Anchor peers updated successfully"
}

# Main execution
main() {
    echo "=========================================="
    echo "E-Attestation Blockchain Network Setup"
    echo "=========================================="
    
    cleanup
    generate_crypto
    generate_channel_artifacts
    start_network
    create_channel
    update_anchor_peers
    
    echo ""
    echo "=========================================="
    echo -e "${GREEN}Network started successfully!${NC}"
    echo "=========================================="
    echo ""
    echo "To deploy chaincode, run: ./deploy-chaincode.sh"
    echo "To stop the network, run: ./stop-network.sh"
    echo ""
}

main "$@"
