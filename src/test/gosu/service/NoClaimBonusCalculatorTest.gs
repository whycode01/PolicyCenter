package service

uses fixtures.TestFixtures
uses org.junit.jupiter.api.Assertions
uses org.junit.jupiter.api.BeforeEach
uses org.junit.jupiter.api.Test

class NoClaimBonusCalculatorTest {

  var _calculator : NoClaimBonusCalculator
  var _standardCalculator : StandardPremiumCalculator

  @BeforeEach
  function setUp() {
    _standardCalculator = new StandardPremiumCalculator()
    _calculator = new NoClaimBonusCalculator(_standardCalculator)
  }

  @Test
  function policyWithNoClaims_appliesTenPercentDiscountOnTopOfStandardCalculation() {
    var policy = TestFixtures.pol2004()
    var standardPremium = _standardCalculator.calculatePremium(policy)
    var premium = _calculator.calculatePremium(policy)
    Assertions.assertEquals(standardPremium * 0.90, premium, 0.01)
  }

  @Test
  function policyWithClaims_doesNotApplyDiscount() {
    var policy = TestFixtures.pol2001()
    var standardPremium = _standardCalculator.calculatePremium(policy)
    var premium = _calculator.calculatePremium(policy)
    Assertions.assertEquals(standardPremium, premium, 0.01)
  }
}
