package service

uses fixtures.TestFixtures
uses org.junit.jupiter.api.Assertions
uses org.junit.jupiter.api.BeforeEach
uses org.junit.jupiter.api.Test

class StandardPremiumCalculatorTest {

  var _calculator : StandardPremiumCalculator

  @BeforeEach
  function setUp() {
    _calculator = new StandardPremiumCalculator()
  }

  @Test
  function carPolicy_youngDriverWithOneClaim_returns750() {
    var policy = TestFixtures.pol2001()
    var premium = _calculator.calculatePremium(policy)
    Assertions.assertEquals(750.0, premium, 0.01)
  }

  @Test
  function bikePolicy_experiencedDriverWithTwoClaims_returns600() {
    var policy = TestFixtures.pol2003()
    var premium = _calculator.calculatePremium(policy)
    Assertions.assertEquals(600.0, premium, 0.01)
  }

  @Test
  function truckPolicy_youngDriverWithNoClaims_returns960() {
    var policy = TestFixtures.pol2002()
    var premium = _calculator.calculatePremium(policy)
    Assertions.assertEquals(960.0, premium, 0.01)
  }
}
