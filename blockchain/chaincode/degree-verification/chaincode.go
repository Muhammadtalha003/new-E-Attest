/*
 * E-Attestation Degree Verification Smart Contract
 *
 * This chaincode manages the lifecycle of academic credentials on the blockchain.
 * It handles:
 * - Admission registration
 * - Academic record storage
 * - HEC verification decisions
 * - Credential revocation
 */

package main

import (
	"encoding/json"
	"fmt"
	"time"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

// SmartContract provides functions for managing credentials
type SmartContract struct {
	contractapi.Contract
}

// Credential represents a degree credential on the blockchain
type Credential struct {
	CredentialID    string            `json:"credentialId"`
	StudentRefID    string            `json:"studentRefId"`
	UniversityCode  string            `json:"universityCode"`
	UniversityMSP   string            `json:"universityMSP"`
	AdmissionHash   string            `json:"admissionHash"`
	AcademicHash    string            `json:"academicHash"`
	CGPA            string            `json:"cgpa"`
	TotalCredits    string            `json:"totalCredits"`
	ValidationScore string            `json:"validationScore"`
	Status          string            `json:"status"`
	HECDecision     string            `json:"hecDecision"`
	HECVerifierID   string            `json:"hecVerifierId"`
	HECRemarks      string            `json:"hecRemarks"`
	IsRevoked       bool              `json:"isRevoked"`
	RevokedBy       string            `json:"revokedBy"`
	RevocationReason string           `json:"revocationReason"`
	CreatedAt       string            `json:"createdAt"`
	UpdatedAt       string            `json:"updatedAt"`
	History         []HistoryEntry    `json:"history"`
}

// HistoryEntry represents a single history entry for audit trail
type HistoryEntry struct {
	Action      string `json:"action"`
	PerformedBy string `json:"performedBy"`
	Timestamp   string `json:"timestamp"`
	Details     string `json:"details"`
}

// InitLedger initializes the ledger with sample data (optional)
func (s *SmartContract) InitLedger(ctx contractapi.TransactionContextInterface) error {
	fmt.Println("Degree Verification Chaincode initialized")
	return nil
}

// RegisterAdmission registers a new student admission on the blockchain
func (s *SmartContract) RegisterAdmission(
	ctx contractapi.TransactionContextInterface,
	credentialId string,
	studentRefId string,
	admissionHash string,
	universityCode string,
	universityMSP string,
	timestamp string,
) error {
	// Check if credential already exists
	exists, err := s.CredentialExists(ctx, credentialId)
	if err != nil {
		return err
	}
	if exists {
		return fmt.Errorf("credential %s already exists", credentialId)
	}

	// Get the MSP ID of the submitting organization
	clientMSP, err := ctx.GetClientIdentity().GetMSPID()
	if err != nil {
		return fmt.Errorf("failed to get client MSP ID: %v", err)
	}

	// Create new credential
	credential := Credential{
		CredentialID:   credentialId,
		StudentRefID:   studentRefId,
		UniversityCode: universityCode,
		UniversityMSP:  universityMSP,
		AdmissionHash:  admissionHash,
		Status:         "ADMISSION_REGISTERED",
		IsRevoked:      false,
		CreatedAt:      timestamp,
		UpdatedAt:      timestamp,
		History: []HistoryEntry{
			{
				Action:      "ADMISSION_REGISTERED",
				PerformedBy: clientMSP,
				Timestamp:   timestamp,
				Details:     fmt.Sprintf("Admission registered with hash: %s", admissionHash),
			},
		},
	}

	// Save to ledger
	credentialJSON, err := json.Marshal(credential)
	if err != nil {
		return err
	}

	return ctx.GetStub().PutState(credentialId, credentialJSON)
}

// StoreAcademicRecord stores the academic record hash on the blockchain
func (s *SmartContract) StoreAcademicRecord(
	ctx contractapi.TransactionContextInterface,
	credentialId string,
	studentRefId string,
	academicHash string,
	cgpa string,
	totalCredits string,
	validationScore string,
	universityCode string,
	timestamp string,
) error {
	// Get existing credential
	credential, err := s.GetCredential(ctx, credentialId)
	if err != nil {
		return err
	}

	// Verify the student reference ID matches
	if credential.StudentRefID != studentRefId {
		return fmt.Errorf("student reference ID mismatch")
	}

	// Get the MSP ID of the submitting organization
	clientMSP, err := ctx.GetClientIdentity().GetMSPID()
	if err != nil {
		return fmt.Errorf("failed to get client MSP ID: %v", err)
	}

	// Update credential
	credential.AcademicHash = academicHash
	credential.CGPA = cgpa
	credential.TotalCredits = totalCredits
	credential.ValidationScore = validationScore
	credential.Status = "ACADEMIC_RECORD_STORED"
	credential.UpdatedAt = timestamp

	// Add history entry
	credential.History = append(credential.History, HistoryEntry{
		Action:      "ACADEMIC_RECORD_STORED",
		PerformedBy: clientMSP,
		Timestamp:   timestamp,
		Details:     fmt.Sprintf("Academic record stored. CGPA: %s, Credits: %s, Validation Score: %s", cgpa, totalCredits, validationScore),
	})

	// Save to ledger
	credentialJSON, err := json.Marshal(credential)
	if err != nil {
		return err
	}

	return ctx.GetStub().PutState(credentialId, credentialJSON)
}

// StoreVerificationDecision stores HEC verification decision on the blockchain
func (s *SmartContract) StoreVerificationDecision(
	ctx contractapi.TransactionContextInterface,
	credentialId string,
	decision string,
	hecUserId string,
	admissionHash string,
	academicHash string,
	remarks string,
	timestamp string,
) error {
	// Get existing credential
	credential, err := s.GetCredential(ctx, credentialId)
	if err != nil {
		return err
	}

	// Check if credential is already verified or revoked
	if credential.HECDecision != "" && credential.HECDecision != "PENDING" {
		return fmt.Errorf("credential has already been verified with decision: %s", credential.HECDecision)
	}
	if credential.IsRevoked {
		return fmt.Errorf("cannot verify a revoked credential")
	}

	// Get the MSP ID of the submitting organization
	clientMSP, err := ctx.GetClientIdentity().GetMSPID()
	if err != nil {
		return fmt.Errorf("failed to get client MSP ID: %v", err)
	}

	// Verify HEC organization
	if clientMSP != "HECMSP" {
		return fmt.Errorf("only HEC can verify credentials")
	}

	// Validate decision
	if decision != "APPROVED" && decision != "REJECTED" {
		return fmt.Errorf("invalid decision: must be APPROVED or REJECTED")
	}

	// Update credential
	credential.HECDecision = decision
	credential.HECVerifierID = hecUserId
	credential.HECRemarks = remarks
	credential.Status = fmt.Sprintf("HEC_%s", decision)
	credential.UpdatedAt = timestamp

	// Add history entry
	credential.History = append(credential.History, HistoryEntry{
		Action:      fmt.Sprintf("HEC_%s", decision),
		PerformedBy: hecUserId,
		Timestamp:   timestamp,
		Details:     fmt.Sprintf("HEC verification decision: %s. Remarks: %s", decision, remarks),
	})

	// Save to ledger
	credentialJSON, err := json.Marshal(credential)
	if err != nil {
		return err
	}

	return ctx.GetStub().PutState(credentialId, credentialJSON)
}

// RevokeCredential revokes a credential on the blockchain
func (s *SmartContract) RevokeCredential(
	ctx contractapi.TransactionContextInterface,
	credentialId string,
	revokedBy string,
	reason string,
	previousStatus string,
	timestamp string,
) error {
	// Get existing credential
	credential, err := s.GetCredential(ctx, credentialId)
	if err != nil {
		return err
	}

	// Check if already revoked
	if credential.IsRevoked {
		return fmt.Errorf("credential is already revoked")
	}

	// Get the MSP ID of the submitting organization
	clientMSP, err := ctx.GetClientIdentity().GetMSPID()
	if err != nil {
		return fmt.Errorf("failed to get client MSP ID: %v", err)
	}

	// Only HEC can revoke credentials
	if clientMSP != "HECMSP" {
		return fmt.Errorf("only HEC can revoke credentials")
	}

	// Update credential
	credential.IsRevoked = true
	credential.RevokedBy = revokedBy
	credential.RevocationReason = reason
	credential.Status = "REVOKED"
	credential.UpdatedAt = timestamp

	// Add history entry
	credential.History = append(credential.History, HistoryEntry{
		Action:      "CREDENTIAL_REVOKED",
		PerformedBy: revokedBy,
		Timestamp:   timestamp,
		Details:     fmt.Sprintf("Credential revoked. Previous status: %s. Reason: %s", previousStatus, reason),
	})

	// Save to ledger
	credentialJSON, err := json.Marshal(credential)
	if err != nil {
		return err
	}

	return ctx.GetStub().PutState(credentialId, credentialJSON)
}

// GetCredential returns a credential by ID
func (s *SmartContract) GetCredential(ctx contractapi.TransactionContextInterface, credentialId string) (*Credential, error) {
	credentialJSON, err := ctx.GetStub().GetState(credentialId)
	if err != nil {
		return nil, fmt.Errorf("failed to read from world state: %v", err)
	}
	if credentialJSON == nil {
		return nil, fmt.Errorf("credential %s does not exist", credentialId)
	}

	var credential Credential
	err = json.Unmarshal(credentialJSON, &credential)
	if err != nil {
		return nil, err
	}

	return &credential, nil
}

// CredentialExists checks if a credential exists
func (s *SmartContract) CredentialExists(ctx contractapi.TransactionContextInterface, credentialId string) (bool, error) {
	credentialJSON, err := ctx.GetStub().GetState(credentialId)
	if err != nil {
		return false, fmt.Errorf("failed to read from world state: %v", err)
	}

	return credentialJSON != nil, nil
}

// GetCredentialHistory returns the history of a credential
func (s *SmartContract) GetCredentialHistory(ctx contractapi.TransactionContextInterface, credentialId string) ([]HistoryEntry, error) {
	credential, err := s.GetCredential(ctx, credentialId)
	if err != nil {
		return nil, err
	}

	return credential.History, nil
}

// GetStudentCredentials returns all credentials for a student
func (s *SmartContract) GetStudentCredentials(ctx contractapi.TransactionContextInterface, studentRefId string) ([]*Credential, error) {
	queryString := fmt.Sprintf(`{"selector":{"studentRefId":"%s"}}`, studentRefId)
	
	resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var credentials []*Credential
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var credential Credential
		err = json.Unmarshal(queryResponse.Value, &credential)
		if err != nil {
			return nil, err
		}
		credentials = append(credentials, &credential)
	}

	return credentials, nil
}

// GetUniversityCredentials returns all credentials for a university
func (s *SmartContract) GetUniversityCredentials(ctx contractapi.TransactionContextInterface, universityCode string) ([]*Credential, error) {
	queryString := fmt.Sprintf(`{"selector":{"universityCode":"%s"}}`, universityCode)
	
	resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var credentials []*Credential
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var credential Credential
		err = json.Unmarshal(queryResponse.Value, &credential)
		if err != nil {
			return nil, err
		}
		credentials = append(credentials, &credential)
	}

	return credentials, nil
}

// GetPendingVerifications returns all credentials pending HEC verification
func (s *SmartContract) GetPendingVerifications(ctx contractapi.TransactionContextInterface) ([]*Credential, error) {
	queryString := `{"selector":{"status":"ACADEMIC_RECORD_STORED","hecDecision":"","isRevoked":false}}`
	
	resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var credentials []*Credential
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var credential Credential
		err = json.Unmarshal(queryResponse.Value, &credential)
		if err != nil {
			return nil, err
		}
		credentials = append(credentials, &credential)
	}

	return credentials, nil
}

// VerifyCredential verifies a credential by checking its status and hashes
func (s *SmartContract) VerifyCredential(
	ctx contractapi.TransactionContextInterface,
	credentialId string,
	admissionHash string,
	academicHash string,
) (bool, error) {
	credential, err := s.GetCredential(ctx, credentialId)
	if err != nil {
		return false, err
	}

	// Check if revoked
	if credential.IsRevoked {
		return false, fmt.Errorf("credential has been revoked")
	}

	// Check HEC approval
	if credential.HECDecision != "APPROVED" {
		return false, fmt.Errorf("credential has not been approved by HEC")
	}

	// Verify hashes if provided
	if admissionHash != "" && credential.AdmissionHash != admissionHash {
		return false, fmt.Errorf("admission hash mismatch")
	}
	if academicHash != "" && credential.AcademicHash != academicHash {
		return false, fmt.Errorf("academic hash mismatch")
	}

	return true, nil
}

// GetAllCredentials returns all credentials (for admin purposes)
func (s *SmartContract) GetAllCredentials(ctx contractapi.TransactionContextInterface) ([]*Credential, error) {
	resultsIterator, err := ctx.GetStub().GetStateByRange("", "")
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var credentials []*Credential
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var credential Credential
		err = json.Unmarshal(queryResponse.Value, &credential)
		if err != nil {
			continue // Skip non-credential entries
		}
		credentials = append(credentials, &credential)
	}

	return credentials, nil
}

func main() {
	chaincode, err := contractapi.NewChaincode(&SmartContract{})
	if err != nil {
		fmt.Printf("Error creating degree-verification chaincode: %v\n", err)
		return
	}

	if err := chaincode.Start(); err != nil {
		fmt.Printf("Error starting degree-verification chaincode: %v\n", err)
	}
}
