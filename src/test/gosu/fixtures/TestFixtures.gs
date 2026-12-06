package fixtures

uses model.Customer
uses model.PolicyDetail
uses service.PolicyFactory
uses service.PolicyRegister
uses service.PremiumCalculable
uses service.StandardPremiumCalculator

uses java.time.LocalDate
uses java.util.List

/**
 * Fixed, repeatable test dataset.
 * REFERENCE_DATE is used for all expiry-relative queries so tests never depend on LocalDate.now().
 */
final class TestFixtures {

  public static final var REFERENCE_DATE : LocalDate = LocalDate.of(2026, 8, 9)

  private construct() {
    // utility class
  }

  static function raviKumar() : Customer {
    return new Customer("Ravi Kumar", 22)
  }

  static function meenaIyer() : Customer {
    return new Customer("Meena Iyer", 34)
  }

  static function ajayVerma() : Customer {
    return new Customer("Ajay Verma", 41)
  }

  static function snehaRao() : Customer {
    return new Customer("Sneha Rao", 29)
  }

  static function pol2001() : PolicyDetail {
    return PolicyFactory.createCarPolicy(
        "POL-2001",
        raviKumar(),
        1,
        LocalDate.of(2026, 8, 15),
        "KA-05-1234"
    )
  }

  static function pol2002() : PolicyDetail {
    return PolicyFactory.createTruckPolicy(
        "POL-2002",
        raviKumar(),
        0,
        LocalDate.of(2026, 9, 1),
        12.5
    )
  }

  static function pol2003() : PolicyDetail {
    return PolicyFactory.createBikePolicy(
        "POL-2003",
        meenaIyer(),
        2,
        LocalDate.of(2026, 8, 20),
        150
    )
  }

  static function pol2004() : PolicyDetail {
    return PolicyFactory.createCarPolicy(
        "POL-2004",
        ajayVerma(),
        0,
        LocalDate.of(2027, 1, 10),
        "MH-12-5678"
    )
  }

  static function pol2005() : PolicyDetail {
    return PolicyFactory.createBikePolicy(
        "POL-2005",
        snehaRao(),
        0,
        LocalDate.of(2026, 8, 25),
        125
    )
  }

  static function pol2006() : PolicyDetail {
    return PolicyFactory.createCarPolicy(
        "POL-2006",
        raviKumar(),
        3,
        LocalDate.of(2026, 12, 1),
        "TN-09-9012"
    )
  }

  static function allPolicies() : List<PolicyDetail> {
    return {
        pol2001(),
        pol2002(),
        pol2003(),
        pol2004(),
        pol2005(),
        pol2006()
    }
  }

  static function seededRegister(calculator : PremiumCalculable) : PolicyRegister {
    var register = new PolicyRegister(calculator)
    for (policy in allPolicies()) {
      register.add(policy)
    }
    return register
  }

  static function seededRegister() : PolicyRegister {
    return seededRegister(new StandardPremiumCalculator())
  }
}
