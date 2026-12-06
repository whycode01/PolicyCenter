package model

uses exception.InvalidPolicyDataException
uses java.time.LocalDate

class TruckPolicy extends PolicyDetail {

  var _loadCapacityTons : double as readonly LoadCapacityTons

  static final var MINIMUM_TRUCK_DRIVER_AGE : int = 21

  // Constructor WITH claims history
  construct(policyNum : String,
            customer : Customer,
            previousClaimCount : int,
            expiryDate : LocalDate,
            loadCapacityTons : double) {
    super(policyNum, customer, VehicleType.TRUCK, previousClaimCount, expiryDate)
    checkDriverAge(policyNum, customer)
    _loadCapacityTons = loadCapacityTons
  }

  // Overloaded constructor WITHOUT claims history (assumes 0 claims)
  construct(policyNum : String,
            customer : Customer,
            expiryDate : LocalDate,
            loadCapacityTons : double) {
    super(policyNum, customer, VehicleType.TRUCK, expiryDate)
    checkDriverAge(policyNum, customer)
    _loadCapacityTons = loadCapacityTons
  }

  private function checkDriverAge(policyNum : String, customer : Customer) {
    if (customer.CustomerAge < MINIMUM_TRUCK_DRIVER_AGE) {
      throw new InvalidPolicyDataException(
          policyNum,
          "a truck policy needs a driver of at least ${MINIMUM_TRUCK_DRIVER_AGE}, this driver is ${customer.CustomerAge}"
      )
    }
  }

  override function getPolicyDetails() : String {
    return "Policy ${PolicyNum}" +
        " | Customer: ${Customer.CustomerName}" +
        " | Status: ${Status}" +
        " | Vehicle: ${VehicleType}" +
        " | Expires: ${ExpiryDate}" +
        " | Load Capacity: ${_loadCapacityTons} tons"
  }
}
