package exception

uses java.lang.Exception

class PolicyNotFoundException extends Exception {

  var _policyNumber : String as readonly PolicyNumber

  construct(policyNumber : String, message : String) {
    super(message)
    _policyNumber = policyNumber
  }
}
