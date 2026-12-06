package app

uses exception.InvalidPolicyDataException
uses exception.PolicyBusinessException
uses exception.PolicyNotFoundException
uses model.Customer
uses model.PolicyDetail
uses service.PolicyFactory
uses service.PolicyRegister
uses service.PremiumCalculable
uses service.StandardPremiumCalculator

uses java.lang.Integer
uses java.lang.NumberFormatException
uses java.time.LocalDate

class ExceptionDemo {

  static function main(args : String[]) {
    var calculator : PremiumCalculable = new StandardPremiumCalculator()
    var register = new PolicyRegister(calculator)

    // Injected "today" so renewal-window results are reproducible
    var today = LocalDate.of(2026, 7, 25)
    var carPolicy : PolicyDetail = null

    print("--- Creating policies ---")

    // 1) A GOOD policy: created, registered, and priced
    try {
      carPolicy = PolicyFactory.createCarPolicy(
          "POL-1001",
          new Customer("Ravi", 22),
          1,
          LocalDate.of(2026, 9, 30),
          "KA-05-1234"
      )

      register.add(carPolicy)

      print(carPolicy.getPolicyDetails())
      print("Premium: ${calculator.calculatePremium(carPolicy)}")
    } catch (e : PolicyBusinessException) {
      printRefusal(e)
    } finally {
      print("AUDIT: create POL-1001 -> ${carPolicy != null ? 'OK' : 'FAILED'}")
    }

    // 2) A 19-year-old TRUCK driver: refused (truck-only rule)
    try {
      var badTruck = PolicyFactory.createTruckPolicy(
          "POL-1002",
          new Customer("Imran", 19),
          0,
          LocalDate.of(2026, 12, 1),
          8.0
      )

      register.add(badTruck)
      print(badTruck.getPolicyDetails())
      print("AUDIT: create POL-1002 -> OK")
    } catch (e : PolicyBusinessException) {
      printRefusal(e)
      print("AUDIT: create POL-1002 -> FAILED")
    }

    // ---------------------------------------------------------
    print("\n--- Register ---")
    print("POL-1001 registered")

    // 3) Duplicate policy number: refused
    try {
      register.add(carPolicy)
    } catch (e : PolicyBusinessException) {
      printRefusal(e)
    }

    // 4) Lookup a number that does not exist: refused (checked exception)
    try {
      register.findByNumber("POL-9999")
    } catch (e : PolicyNotFoundException) {
      print("REFUSED [${(typeof e).RelativeName}] ${e.PolicyNumber}: ${e.Message}")
    }

    // ---------------------------------------------------------
    print("\n--- Renewal ---")

    // 5) Renew too early: refused, says how many days early
    try {
      print("renew POL-1001 on ${today}")
      carPolicy.renew(today)
    } catch (e : PolicyBusinessException) {
      printRefusal(e)
    } finally {
      print("AUDIT: renew POL-1001 -> FAILED")
    }

    // 6) Renew with 3+ claims: refused -> underwriting
    carPolicy.recordClaim()
    carPolicy.recordClaim()
    print("recordClaim() x2 -> claims is now ${carPolicy.PreviousClaimCount}")

    try {
      var inWindow = LocalDate.of(2026, 9, 15)
      print("renew POL-1001 on ${inWindow}")
      carPolicy.renew(inWindow)
    } catch (e : PolicyBusinessException) {
      printRefusal(e)
    } finally {
      print("AUDIT: renew POL-1001 -> FAILED")
    }

    // ---------------------------------------------------------
    print("\n--- Status ---")

    // 7) Expire then try to renew: refused (illegal status change)
    carPolicy.expire()
    print("expire() -> status is now ${carPolicy.Status}")

    try {
      carPolicy.renew(LocalDate.of(2026, 9, 15))
    } catch (e : PolicyBusinessException) {
      printRefusal(e)
    } finally {
      print("AUDIT: renew POL-1001 -> FAILED")
    }

    // ---------------------------------------------------------
    // BONUS: exception chaining demo
    print("\n--- Chained exception ---")
    try {
      parseEngineCc("POL-1003", "abc")
    } catch (e : PolicyBusinessException) {
      printRefusal(e)
      print("   caused by -> ${e.Cause}")
    }

    print("\nProgram finished normally.")
  }

  private static function printRefusal(e : PolicyBusinessException) {
    print("REFUSED [${(typeof e).RelativeName}] ${e.PolicyNumber}: ${e.Message}")
  }

  private static function parseEngineCc(policyNum : String, text : String) {
    try {
      Integer.parseInt(text)
    } catch (nfe : NumberFormatException) {
      throw new InvalidPolicyDataException(
          policyNum,
          "engine CC must be a number, got '${text}'",
          nfe
      )
    }
  }
}
