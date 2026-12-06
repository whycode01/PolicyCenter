package service

uses model.PolicyDetail

interface PremiumCalculable {
  function calculatePremium(policy : PolicyDetail) : double
}
