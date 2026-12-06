package service

uses model.BikePolicy
uses model.CarPolicy
uses model.Customer
uses model.PolicyDetail
uses model.TruckPolicy
uses java.time.LocalDate

final class PolicyFactory {

  private construct() {
    // Prevent instantiation
  }

  static function createCarPolicy(policyNum : String,
                                  customer : Customer,
                                  previousClaimCount : int,
                                  expiryDate : LocalDate,
                                  registrationNumber : String) : PolicyDetail {
    return new CarPolicy(policyNum, customer, previousClaimCount, expiryDate, registrationNumber)
  }

  static function createTruckPolicy(policyNum : String,
                                    customer : Customer,
                                    previousClaimCount : int,
                                    expiryDate : LocalDate,
                                    loadCapacityTons : double) : PolicyDetail {
    return new TruckPolicy(policyNum, customer, previousClaimCount, expiryDate, loadCapacityTons)
  }

  static function createBikePolicy(policyNum : String,
                                   customer : Customer,
                                   previousClaimCount : int,
                                   expiryDate : LocalDate,
                                   engineCC : int) : PolicyDetail {
    return new BikePolicy(policyNum, customer, previousClaimCount, expiryDate, engineCC)
  }
}
