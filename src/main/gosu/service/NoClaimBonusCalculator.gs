package service

uses model.PolicyDetail

class NoClaimBonusCalculator implements PremiumCalculable {

  static final var NO_CLAIM_DISCOUNT_PERCENT : double = 10.0

  var _wrappedCalculator : PremiumCalculable

  construct(wrappedCalculator : PremiumCalculable) {
    _wrappedCalculator = wrappedCalculator
  }

  override function calculatePremium(policy : PolicyDetail) : double {
    var finalPremium = _wrappedCalculator.calculatePremium(policy)

    if (policy.PreviousClaimCount == 0) {
      finalPremium -= (finalPremium * NO_CLAIM_DISCOUNT_PERCENT) / 100.0
    }

    return finalPremium
  }
}
