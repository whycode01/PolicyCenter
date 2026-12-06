package service

uses exception.InvalidPolicyDataException
uses fixtures.TestFixtures
uses model.Customer
uses org.junit.jupiter.api.Assertions
uses org.junit.jupiter.api.BeforeEach
uses org.junit.jupiter.api.Test

uses java.time.LocalDate

class PolicyValidatorTest {

  var _validator : PolicyValidator

  @BeforeEach
  function setUp() {
    _validator = new PolicyValidator()
  }

  @Test
  function validPolicy_passesWithoutThrowing() {
    var policy = TestFixtures.pol2004()
    Assertions.assertDoesNotThrow(\ -> _validator.validatePolicy(policy))
  }

  @Test
  function nullPolicy_throwsInvalidPolicyDataException() {
    Assertions.assertThrows(InvalidPolicyDataException, \ -> _validator.validatePolicy(null))
  }

  @Test
  function emptyPolicyNumber_throwsInvalidPolicyDataException() {
    var policy = PolicyFactory.createCarPolicy(
        "   ",
        new Customer("Test", 30),
        0,
        LocalDate.of(2026, 12, 1),
        "REG-123"
    )
    Assertions.assertThrows(InvalidPolicyDataException, \ -> _validator.validatePolicy(policy))
  }
}
