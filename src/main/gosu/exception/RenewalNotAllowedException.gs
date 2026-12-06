package exception

class RenewalNotAllowedException extends PolicyBusinessException {

  construct(policyNumber : String, message : String) {
    super(policyNumber, message)
  }
}
