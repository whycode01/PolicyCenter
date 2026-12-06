package service

uses exception.InvalidPolicyDataException
uses model.PolicyDetail
uses model.VehicleType

class PolicyValidator {

  static final var MINIMUM_AGE : int = 18
  static final var MAXIMUM_AGE : int = 100

  function validatePolicyCount(count : int) {
    if (count <= 0) {
      throw new InvalidPolicyDataException(null, "number of policies must be greater than 0")
    }
  }

  function validatePolicyNumber(policyNum : String) {
    if (policyNum == null or policyNum.trim().Empty) {
      throw new InvalidPolicyDataException(policyNum, "policy number cannot be empty")
    }

    if (not policyNum.matches("[A-Za-z0-9-]+")) {
      throw new InvalidPolicyDataException(policyNum, "policy number must be alphanumeric")
    }
  }

  function validateAge(age : int) {
    if (age < MINIMUM_AGE or age > MAXIMUM_AGE) {
      throw new InvalidPolicyDataException(
          null,
          "age must be between ${MINIMUM_AGE} and ${MAXIMUM_AGE}, got ${age}"
      )
    }
  }

  function validateVehicleType(vehicleType : VehicleType) {
    if (vehicleType == null) {
      throw new InvalidPolicyDataException(null, "vehicle type cannot be null")
    }
  }

  function validateClaimCount(claimCount : int) {
    if (claimCount < 0) {
      throw new InvalidPolicyDataException(null, "claim count cannot be negative, got ${claimCount}")
    }
  }

  function validatePolicy(policy : PolicyDetail) {
    if (policy == null) {
      throw new InvalidPolicyDataException(null, "policy cannot be null")
    }

    validatePolicyNumber(policy.PolicyNum)

    var customer = policy.Customer
    if (customer == null) {
      throw new InvalidPolicyDataException(policy.PolicyNum, "customer cannot be null")
    }

    validateAge(customer.CustomerAge)
    validateVehicleType(policy.VehicleType)
    validateClaimCount(policy.PreviousClaimCount)
  }
}
