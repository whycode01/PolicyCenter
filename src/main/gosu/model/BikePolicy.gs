package model

uses java.time.LocalDate

class BikePolicy extends PolicyDetail {

  var _engineCC : int as readonly EngineCC

  // Constructor WITH claims history
  construct(policyNum : String,
            customer : Customer,
            previousClaimCount : int,
            expiryDate : LocalDate,
            engineCC : int) {
    super(policyNum, customer, VehicleType.BIKE, previousClaimCount, expiryDate)
    _engineCC = engineCC
  }

  // Overloaded constructor WITHOUT claims history (assumes 0 claims)
  construct(policyNum : String,
            customer : Customer,
            expiryDate : LocalDate,
            engineCC : int) {
    super(policyNum, customer, VehicleType.BIKE, expiryDate)
    _engineCC = engineCC
  }

  override function getPolicyDetails() : String {
    return "Policy ${PolicyNum}" +
        " | Customer: ${Customer.CustomerName}" +
        " | Status: ${Status}" +
        " | Vehicle: ${VehicleType}" +
        " | Expires: ${ExpiryDate}" +
        " | Engine CC: ${_engineCC}"
  }
}
