package app

uses exception.InvalidPolicyDataException
uses exception.PolicyBusinessException
uses exception.PolicyNotFoundException
uses model.Customer
uses model.PolicyDetail
uses model.VehicleType
uses service.NoClaimBonusCalculator
uses service.PolicyFactory
uses service.PolicyRegister
uses service.PolicyValidator
uses service.PremiumCalculable
uses service.StandardPremiumCalculator

uses java.lang.Double
uses java.lang.Exception
uses java.lang.IllegalArgumentException
uses java.lang.Integer
uses java.lang.NumberFormatException
uses java.time.LocalDate
uses java.time.format.DateTimeParseException
uses java.util.Scanner

class PremiumCalculatorApp {

  static final var MINIMUM_TRUCK_DRIVER_AGE : int = 21
  static final var REFERENCE_DATE : LocalDate = LocalDate.of(2026, 8, 9)

  final var _scanner : Scanner = new Scanner(System.in)
  final var _validator : PolicyValidator = new PolicyValidator()
  final var _register : PolicyRegister
  final var _standardCalculator : PremiumCalculable
  final var _noClaimCalculator : PremiumCalculable

  construct() {
    _standardCalculator = new StandardPremiumCalculator()
    _noClaimCalculator = new NoClaimBonusCalculator(_standardCalculator)
    _register = new PolicyRegister(_noClaimCalculator)
  }

  static function main(args : String[]) {
    new PremiumCalculatorApp().run()
  }

  function run() {
    printBanner()
    seedData()

    while (true) {
      printMenu()
      var choice = readInt("Enter Choice : ")

      switch (choice) {
        case 1:
          handleAddPolicy()
          break
        case 2:
          handleRecordClaim()
          break
        case 3:
          handleExpirePolicy()
          break
        case 4:
          handleRenewPolicy()
          break
        case 5:
          handleShowPolicy()
          break
        case 6:
          handleShowPremium()
          break
        case 7:
          handleViewByCustomer()
          break
        case 8:
          handleViewByVehicleType()
          break
        case 9:
          handleViewExpiringSoon()
          break
        case 10:
          handleViewSummary()
          break
        case 11:
          handleFindSimilarPolicyHolders()
          break
        case 12:
          handleTotalPremiumForVehicleType()
          break
        case 13:
          handleCountPoliciesByVehicleType()
          break
        case 14:
          handlePoliciesExpiringWithin()
          break
        case 15:
          handleCustomerWithMostPolicies()
          break
        case 16:
          handleTop5ByPremium()
          break
        case 17:
          print("Application Closed")
          _scanner.close()
          return
        default:
          print("Invalid Choice")
      }
    }
  }

  private function printBanner() {
    print("================================================")
    print("      INSURANCE PREMIUM CALCULATOR")
    print("================================================")

    print("\nVEHICLE BASE PREMIUMS")
    print("--------------------------------")
    print("BIKE  : Rs. 300")
    print("CAR   : Rs. 500")
    print("TRUCK : Rs. 800")

    print("\nPREMIUM RULES")
    print("--------------------------------")
    print("Age <= 25  : +20% Loading")
    print("Age > 25   : +0% Loading")
    print("Each Claim : +Rs. 150")
    print("No Claim Bonus : 10% Discount")
  }

  private function handleAddPolicy() {
    print("\n========== ADD POLICY ==========")

    var policyNum = readPolicyNumber()
    var customerName = readLine("Customer Name : ")
    var vehicleType = readVehicleType(policyNum)
    var customerAge = readCustomerAge(policyNum, vehicleType)
    var customer = new Customer(customerName, customerAge)
    var previousClaims = readPreviousClaims()
    var expiryDate = readExpiryDate(policyNum)

    try {
      var newPolicy = buildPolicy(policyNum, customer, vehicleType, previousClaims, expiryDate)
      _register.add(newPolicy)
      print("Policy Added Successfully")
    } catch (e : PolicyBusinessException) {
      printRefusal(e)
      if (e.Cause != null) {
        print("   caused by -> ${e.Cause}")
      }
    }
  }

  private function readPolicyNumber() : String {
    while (true) {
      try {
        var policyNum = readLine("Policy Number : ")
        _validator.validatePolicyNumber(policyNum)
        return policyNum
      } catch (e : InvalidPolicyDataException) {
        printRefusal(e)
      }
    }
  }

  private function readVehicleType(policyNum : String) : VehicleType {
    while (true) {
      try {
        var input = readLine("Vehicle Type (BIKE/CAR/TRUCK): ")
        return VehicleType.valueOf(input.trim().toUpperCase())
      } catch (e : IllegalArgumentException) {
        print("REFUSED [InvalidPolicyDataException] ${policyNum}: vehicle type must be BIKE, CAR or TRUCK")
      }
    }
  }

  private function readCustomerAge(policyNum : String, vehicleType : VehicleType) : int {
    while (true) {
      try {
        var customerAge = readInt("Customer Age : ")
        _validator.validateAge(customerAge)

        if (vehicleType == VehicleType.TRUCK and customerAge < MINIMUM_TRUCK_DRIVER_AGE) {
          throw new InvalidPolicyDataException(
              policyNum,
              "a truck policy needs a driver of at least ${MINIMUM_TRUCK_DRIVER_AGE}, this driver is ${customerAge}"
          )
        }

        return customerAge
      } catch (e : InvalidPolicyDataException) {
        printRefusal(e)
      }
    }
  }

  private function readPreviousClaims() : int {
    while (true) {
      try {
        var previousClaims = readInt("Previous Claim Count : ")
        _validator.validateClaimCount(previousClaims)
        return previousClaims
      } catch (e : InvalidPolicyDataException) {
        printRefusal(e)
      }
    }
  }

  private function readExpiryDate(policyNum : String) : LocalDate {
    while (true) {
      try {
        var input = readLine("Expiry Date (yyyy-MM-dd): ")
        var expiryDate = LocalDate.parse(input.trim())

        if (expiryDate.isBefore(LocalDate.now())) {
          throw new InvalidPolicyDataException(
              policyNum,
              "expiry date cannot be in the past, got ${expiryDate}"
          )
        }

        return expiryDate
      } catch (e : DateTimeParseException) {
        print("REFUSED [InvalidPolicyDataException] ${policyNum}: date must be in yyyy-MM-dd format")
      } catch (e : InvalidPolicyDataException) {
        printRefusal(e)
      }
    }
  }

  private function buildPolicy(policyNum : String,
                               customer : Customer,
                               vehicleType : VehicleType,
                               previousClaims : int,
                               expiryDate : LocalDate) : PolicyDetail {
    switch (vehicleType) {
      case CAR:
        var registrationNumber = readLine("Registration Number : ")
        return PolicyFactory.createCarPolicy(policyNum, customer, previousClaims, expiryDate, registrationNumber)

      case BIKE:
        var engineCC = readEngineCC(policyNum)
        return PolicyFactory.createBikePolicy(policyNum, customer, previousClaims, expiryDate, engineCC)

      case TRUCK:
        var loadCapacity = readLoadCapacity(policyNum)
        return PolicyFactory.createTruckPolicy(policyNum, customer, previousClaims, expiryDate, loadCapacity)

      default:
        throw new InvalidPolicyDataException(policyNum, "unsupported vehicle type: ${vehicleType}")
    }
  }

  private function readEngineCC(policyNum : String) : int {
    while (true) {
      try {
        var engineText = readLine("Engine CC : ")
        return Integer.parseInt(engineText.trim())
      } catch (nfe : NumberFormatException) {
        print("REFUSED [InvalidPolicyDataException] ${policyNum}: engine CC must be a number")
      }
    }
  }

  private function readLoadCapacity(policyNum : String) : double {
    while (true) {
      try {
        var loadText = readLine("Load Capacity (Tons) : ")
        return Double.parseDouble(loadText.trim())
      } catch (nfe : NumberFormatException) {
        print("REFUSED [InvalidPolicyDataException] ${policyNum}: load capacity must be a number")
      }
    }
  }

  private function printMenu() {
    print("\n========== POLICY MENU ==========")
    print("1. Add Policy")
    print("2. Record Claim")
    print("3. Expire Policy")
    print("4. Renew Policy")
    print("5. Show Policy")
    print("6. Show Premium")
    print("7. View Policies By Customer")
    print("8. View Policies By Vehicle Type")
    print("9. View Policies Expiring Soon")
    print("10. View Premium Summary By Vehicle Type")
    print("11. Find Similar Policy Holders")
    print("12. Total Premium For Vehicle Type")
    print("13. Count Policies By Vehicle Type")
    print("14. Policies Expiring Within N Days")
    print("15. Customer With Most Policies")
    print("16. Top 5 Policies By Premium")
    print("17. Exit")
  }

  private function handleRecordClaim() {
    try {
      var selectedPolicy = readSelectedPolicy()
      selectedPolicy.recordClaim()

      print("Claim Added Successfully")
      print("Claims : ${selectedPolicy.PreviousClaimCount}")
    } catch (e : PolicyNotFoundException) {
      printRefusal(e)
    } catch (e : PolicyBusinessException) {
      printRefusal(e)
    }
  }

  private function handleExpirePolicy() {
    try {
      var selectedPolicy = readSelectedPolicy()
      selectedPolicy.expire()

      print("Policy Expired")
      print("Status : ${selectedPolicy.Status}")
    } catch (e : PolicyNotFoundException) {
      printRefusal(e)
    } catch (e : PolicyBusinessException) {
      printRefusal(e)
    }
  }

  private function handleRenewPolicy() {
    try {
      var selectedPolicy = readSelectedPolicy()
      var today = readTodayDate()
      selectedPolicy.renew(today)

      print("Policy Renewed")
      print("Status : ${selectedPolicy.Status}")
    } catch (e : PolicyNotFoundException) {
      printRefusal(e)
    } catch (e : PolicyBusinessException) {
      printRefusal(e)
    }
  }

  private function handleShowPolicy() {
    try {
      var selectedPolicy = readSelectedPolicy()
      print(selectedPolicy.getPolicyDetails())
    } catch (e : PolicyNotFoundException) {
      printRefusal(e)
    } catch (e : PolicyBusinessException) {
      printRefusal(e)
    }
  }

  private function handleShowPremium() {
    try {
      var selectedPolicy = readSelectedPolicy()
      print("Premium: ${_noClaimCalculator.calculatePremium(selectedPolicy)}")
    } catch (e : PolicyNotFoundException) {
      printRefusal(e)
    } catch (e : PolicyBusinessException) {
      printRefusal(e)
    }
  }

  private function handleViewByCustomer() {
    var customerName = readLine("Enter Customer Name : ")
    var policies = _register.findByCustomer(customerName)

    if (policies.Empty) {
      print("No policies found for customer: ${customerName}")
      return
    }

    print("\nPolicies for ${customerName}:")
    for (policy in policies) {
      print(policy.getPolicyDetails())
    }
  }

  private function handleViewByVehicleType() {
    var vehicleType = readVehicleTypeForLookup()
    var policies = _register.findByVehicleType(vehicleType)

    if (policies.Empty) {
      print("No policies found for vehicle type: ${vehicleType}")
      return
    }

    print("\n${vehicleType} Book:")
    for (policy in policies) {
      print(policy.getPolicyDetails())
    }
  }

  private function handleViewExpiringSoon() {
    var days = readInt("Enter number of days : ")
    var today = readTodayDate()
    var expiringSoon = _register.findExpiringWithin(days, today)

    if (expiringSoon.Empty) {
      print("No policies expiring in the next ${days} days.")
      return
    }

    print("\nPolicies expiring within ${days} days:")
    for (policy in expiringSoon) {
      print(policy.getPolicyDetails())
    }
  }

  private function handleViewSummary() {
    var summary = _register.totalPremiumByVehicleType()

    print("\n========== PREMIUM SUMMARY BY VEHICLE TYPE ==========")
    for (entry in summary.entrySet()) {
      print("${entry.Key} : Rs.${entry.Value}")
    }
  }

  private function readSelectedPolicy() : PolicyDetail {
    var number = readLine("Enter Policy Number : ")
    return _register.findByPolicyNumber(number)
        .orElseThrow(\ -> new PolicyNotFoundException(number, "no policy with this number"))
  }

  private function readVehicleTypeForLookup() : VehicleType {
    while (true) {
      try {
        var input = readLine("Enter Vehicle Type (BIKE/CAR/TRUCK): ")
        return VehicleType.valueOf(input.trim().toUpperCase())
      } catch (e : IllegalArgumentException) {
        print("Invalid vehicle type. Must be BIKE, CAR or TRUCK.")
      }
    }
  }

  private function readTodayDate() : LocalDate {
    try {
      var input = readLine("Enter Today's Date (yyyy-MM-dd): ")
      return LocalDate.parse(input.trim())
    } catch (e : DateTimeParseException) {
      print("Invalid date format. Using system date instead.")
      return LocalDate.now()
    }
  }

  private function readLine(prompt : String) : String {
    System.out.print(prompt)
    return _scanner.nextLine()
  }

  private function readInt(prompt : String) : int {
    while (true) {
      try {
        System.out.print(prompt)
        var value = _scanner.nextInt()
        _scanner.nextLine()
        return value
      } catch (e : Exception) {
        print("Invalid input. Please enter a whole number.")
        _scanner.nextLine()
      }
    }
  }

  private function printRefusal(e : Exception) {
    var policyNumber = "unknown"

    if (e typeis PolicyBusinessException) {
      policyNumber = e.PolicyNumber
    } else if (e typeis PolicyNotFoundException) {
      policyNumber = e.PolicyNumber
    }

    print("REFUSED [${(typeof e).RelativeName}] ${policyNumber}: ${e.Message}")
  }

  private function seedData() {
    _register.add(PolicyFactory.createCarPolicy(
        "POL-2001",
        new Customer("Ravi Kumar", 22),
        1,
        LocalDate.of(2026, 8, 15),
        "KA-05-1234"
    ))

    _register.add(PolicyFactory.createTruckPolicy(
        "POL-2002",
        new Customer("Ravi Kumar", 22),
        0,
        LocalDate.of(2026, 9, 1),
        12.5
    ))

    _register.add(PolicyFactory.createBikePolicy(
        "POL-2003",
        new Customer("Meena Iyer", 34),
        2,
        LocalDate.of(2026, 8, 20),
        150
    ))

    _register.add(PolicyFactory.createCarPolicy(
        "POL-2004",
        new Customer("Ajay Verma", 41),
        0,
        LocalDate.of(2027, 1, 10),
        "MH-12-5678"
    ))

    _register.add(PolicyFactory.createBikePolicy(
        "POL-2005",
        new Customer("Sneha Rao", 29),
        0,
        LocalDate.of(2026, 8, 25),
        125
    ))

    _register.add(PolicyFactory.createCarPolicy(
        "POL-2006",
        new Customer("Ravi Kumar", 22),
        3,
        LocalDate.of(2026, 12, 1),
        "TN-09-9012"
    ))

    print("\nSeed data loaded: ${_register.size()} policies")
  }

  private function handleFindSimilarPolicyHolders() {
    try {
      var selectedPolicy = readSelectedPolicy()
      var customerName = selectedPolicy.Customer.CustomerName
      var similarPolicies = _register.findSimilarPolicyHolders(selectedPolicy.PolicyNum)

      if (similarPolicies.Empty) {
        print("No other customers share the same vehicle-type pattern as ${customerName}")
        return
      }

      print("\nOther customers with the same vehicle-type pattern as ${customerName}:")
      for (policy in similarPolicies) {
        print(policy.getPolicyDetails())
      }
    } catch (e : PolicyNotFoundException) {
      printRefusal(e)
    } catch (e : PolicyBusinessException) {
      printRefusal(e)
    }
  }

  private function handleTotalPremiumForVehicleType() {
    var vehicleType = readVehicleTypeForLookup()
    var total = _register.totalPremiumForVehicleType(vehicleType)
    print("${vehicleType}: ${total}")
  }

  private function handleCountPoliciesByVehicleType() {
    var counts = _register.countPoliciesByVehicleType()

    print("\n========== POLICY COUNT BY VEHICLE TYPE ==========")
    counts.eachKeyAndValue(\ vehicleType, count -> print("${vehicleType} : ${count}"))
  }

  private function handlePoliciesExpiringWithin() {
    var days = readInt("Enter number of days : ")
    var expiringSoon = _register.policiesExpiringWithin(days, REFERENCE_DATE)

    if (expiringSoon.Empty) {
      print("No policies expiring in the next ${days} days.")
      return
    }

    print("\nPolicies expiring within ${days} days of ${REFERENCE_DATE}:")
    expiringSoon.each(\ policy ->
        print("${policy.PolicyNum} | ${policy.Customer.CustomerName} | ${policy.VehicleType} | expires ${policy.ExpiryDate}")
    )
  }

  private function handleCustomerWithMostPolicies() {
    var customer = _register.customerWithMostPolicies()

    customer.ifPresentOrElse(
        \ name -> {
          var count = _register.findByCustomerName(name).Count
          print("${name} (${count} policies)")
        },
        \ -> print("No customers found.")
    )
  }

  private function handleTop5ByPremium() {
    var top5 = _register.top5ByPremium()

    print("\n========== TOP 5 PREMIUMS ==========")
    top5.each(\ policy ->
        print("${policy.PolicyNum} | ${policy.Customer.CustomerName} | ${policy.VehicleType} | Claims: ${policy.PreviousClaimCount} -> ${_noClaimCalculator.calculatePremium(policy)}")
    )
  }
}
