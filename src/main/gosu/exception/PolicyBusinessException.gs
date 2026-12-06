package exception

uses java.lang.RuntimeException
uses java.lang.Throwable

abstract class PolicyBusinessException extends RuntimeException {

  var _policyNumber : String as readonly PolicyNumber

  construct(policyNumber : String, message : String) {
    super(message)
    _policyNumber = policyNumber
  }

  construct(policyNumber : String, message : String, cause : Throwable) {
    super(message, cause)
    _policyNumber = policyNumber
  }
}
