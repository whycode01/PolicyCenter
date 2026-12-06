uses java.lang.Exception
uses java.lang.IllegalArgumentException
uses java.util.Scanner

enum StandaloneVehicleType {
  BIKE(300),
  CAR(500),
  TRUCK(800)

  var _basePremium : int as readonly BasePremium

  private construct(basePremium : int) {
    _basePremium = basePremium
  }
}

var YOUNG_DRIVER_AGE_LIMIT = 25
var YOUNG_DRIVER_LOADING_PERCENT = 20.0
var EXPERIENCED_DRIVER_LOADING_PERCENT = 10.0
var CLAIM_SURCHARGES_PER_CLAIM = 300

function isYoungDriver(age : int) : boolean {
  return age <= YOUNG_DRIVER_AGE_LIMIT
}

function getVehicleType(vehicleType : String) : StandaloneVehicleType {
  try {
    return StandaloneVehicleType.valueOf(vehicleType.trim().toUpperCase())
  } catch (e : Exception) {
    throw new IllegalArgumentException("Invalid Vehicle Type. Allowed values are BIKE, CAR, and TRUCK.")
  }
}

function validateAge(age : int) {
  if (age < 0) {
    throw new IllegalArgumentException("Age cannot be negative.")
  }
  if (age < 18 or age > 100) {
    throw new IllegalArgumentException("Age must be between 18 and 100.")
  }
}

function validateVehicleType(vehicleType : String) {
  if (vehicleType == null or vehicleType.trim().Empty) {
    throw new IllegalArgumentException("Vehicle Type cannot be null or empty.")
  }
  getVehicleType(vehicleType)
}

function validateClaims(claims : int) {
  if (claims < 0) {
    throw new IllegalArgumentException("Number of Claims cannot be negative.")
  }
}

function calculatePremium(age : int, vehicleType : String, numberOfClaims : int) : double {
  var basePremium = getVehicleType(vehicleType).BasePremium
  var finalPremium : double = basePremium

  if (isYoungDriver(age)) {
    finalPremium += (basePremium * YOUNG_DRIVER_LOADING_PERCENT) / 100.0
  } else {
    finalPremium += (basePremium * EXPERIENCED_DRIVER_LOADING_PERCENT) / 100.0
  }

  finalPremium += numberOfClaims * CLAIM_SURCHARGES_PER_CLAIM
  return finalPremium
}

// Script Execution Entry Point
var scanner = new Scanner(System.in)

try {
  print("==============================================")
  print("        INSURANCE PREMIUM CALCULATOR")
  print("==============================================")

  print("\nPremium Calculation Rules:")
  print("----------------------------------------------")

  print("Vehicle Base Premiums:")
  for (vt in StandaloneVehicleType.values()) {
    print("${vt.name()} : Rs. ${vt.BasePremium}")
  }

  print("\nAdditional Charges:")
  print("Young Driver (Age <= ${YOUNG_DRIVER_AGE_LIMIT}) : +${YOUNG_DRIVER_LOADING_PERCENT}% of Base Premium")
  print("Experienced Driver (Age > ${YOUNG_DRIVER_AGE_LIMIT}) : +${EXPERIENCED_DRIVER_LOADING_PERCENT}% of Base Premium")
  print("Each Previous Claim : +Rs. ${CLAIM_SURCHARGES_PER_CLAIM}")

  print("\nInput Requirements:")
  print("- Age must be between 18 and 100")
  print("- Vehicle Type must be BIKE, CAR, or TRUCK")
  print("- Number of Claims cannot be negative")
  print("----------------------------------------------")

  System.out.print("\nEnter Driver Age: ")
  var age = scanner.nextInt()
  scanner.nextLine()
  validateAge(age)

  System.out.print("Enter Vehicle Type (BIKE/CAR/TRUCK): ")
  var vehicleType = scanner.nextLine()
  validateVehicleType(vehicleType)

  System.out.print("Enter Number of Previous Claims: ")
  var claims = scanner.nextInt()
  validateClaims(claims)

  var premium = calculatePremium(age, vehicleType, claims)
  var basePremium = getVehicleType(vehicleType).BasePremium

  print("\n========== PREMIUM BREAKDOWN ==========")
  print("Base Premium : Rs. ${basePremium}")

  if (isYoungDriver(age)) {
    var youngDriverCharge = (basePremium * YOUNG_DRIVER_LOADING_PERCENT) / 100.0
    print("Young Driver Loading (${YOUNG_DRIVER_LOADING_PERCENT}%) : Rs. ${youngDriverCharge}")
  } else {
    var experiencedDriverCharge = (basePremium * EXPERIENCED_DRIVER_LOADING_PERCENT) / 100.0
    print("Experienced Driver Loading (${EXPERIENCED_DRIVER_LOADING_PERCENT}%) : Rs. ${experiencedDriverCharge}")
  }

  print("Claims Loading (${claims} x Rs. ${CLAIM_SURCHARGES_PER_CLAIM}) : Rs. ${claims * CLAIM_SURCHARGES_PER_CLAIM}")
  print("---------------------------------------")
  print("Final Premium : Rs. ${premium}")

} catch (e : IllegalArgumentException) {
  print("\nValidation Error: ${e.Message}")
} catch (e : Exception) {
  print("\nUnexpected Error: ${e.Message}")
} finally {
  print("\nProcess Completed.")
  scanner.close()
}
