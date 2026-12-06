package model

uses java.time.LocalDate

class CarPolicy extends PolicyDetail {

  var _registrationNumber : String as readonly RegistrationNumber

  // Constructor WITH claims history
  construct(policyNum : String,
            customer : Customer,
            previousClaimCount : int,
            expiryDate : LocalDate,
            registrationNumber : String) {
    super(policyNum, customer, VehicleType.CAR, previousClaimCount, expiryDate)
    _registrationNumber = registrationNumber
  }

  // Overloaded constructor WITHOUT claims history (assumes 0 claims)
  construct(policyNum : String,
            customer : Customer,
            expiryDate : LocalDate,
            registrationNumber : String) {
    super(policyNum, customer, VehicleType.CAR, expiryDate)
    _registrationNumber = registrationNumber
  }

  override function getPolicyDetails() : String {
    return "Policy ${PolicyNum}" +
        " | Customer: ${Customer.CustomerName}" +
        " | Status: ${Status}" +
        " | Vehicle: ${VehicleType}" +
        " | Expires: ${ExpiryDate}" +
        " | Registration: ${_registrationNumber}"
  }
}
