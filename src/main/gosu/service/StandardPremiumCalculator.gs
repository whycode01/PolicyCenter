package service

uses model.PolicyDetail
uses model.VehicleType
uses java.lang.IllegalArgumentException

class StandardPremiumCalculator implements PremiumCalculable {

  static final var YOUNG_DRIVER_AGE_LIMIT : int = 25
  static final var YOUNG_DRIVER_LOADING_PERCENT : double = 20.0
  static final var EXPERIENCED_DRIVER_LOADING_PERCENT : double = 0.0
  static final var CLAIM_SURCHARGE_PER_CLAIM : int = 150

  override function calculatePremium(policy : PolicyDetail) : double {
    var basePremium = getBasePremium(policy.VehicleType)
    var finalPremium : double = basePremium

    if (isYoungDriver(policy.Customer.CustomerAge)) {
      finalPremium += (basePremium * YOUNG_DRIVER_LOADING_PERCENT) / 100.0
    } else {
      finalPremium += (basePremium * EXPERIENCED_DRIVER_LOADING_PERCENT) / 100.0
    }

    finalPremium += policy.PreviousClaimCount * CLAIM_SURCHARGE_PER_CLAIM
    return finalPremium
  }

  private function getBasePremium(vehicleType : VehicleType) : int {
    switch (vehicleType) {
      case BIKE:
        return 300
      case CAR:
        return 500
      case TRUCK:
        return 800
      default:
        throw new IllegalArgumentException("Invalid vehicle type.")
    }
  }

  private function isYoungDriver(age : int) : boolean {
    return age <= YOUNG_DRIVER_AGE_LIMIT
  }
}
