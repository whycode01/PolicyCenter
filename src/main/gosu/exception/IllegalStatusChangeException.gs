package exception

class IllegalStatusChangeException extends PolicyBusinessException {

  construct(policyNumber : String, message : String) {
    super(policyNumber, message)
  }
}
