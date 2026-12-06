package exception

uses java.lang.Throwable

class InvalidPolicyDataException extends PolicyBusinessException {

  construct(policyNumber : String, message : String) {
    super(policyNumber, message)
  }

  // Needed for exception chaining (e.g., wrapping NumberFormatException)
  construct(policyNumber : String, message : String, cause : Throwable) {
    super(policyNumber, message, cause)
  }
}
