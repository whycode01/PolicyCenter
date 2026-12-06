package exception

class DuplicatePolicyNumberException extends PolicyBusinessException {

  construct(policyNumber : String, message : String) {
    super(policyNumber, message)
  }
}
