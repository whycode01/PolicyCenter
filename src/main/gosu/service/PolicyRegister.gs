package service

uses exception.DuplicatePolicyNumberException
uses exception.PolicyNotFoundException
uses model.PolicyDetail
uses model.VehicleType

uses java.lang.Math
uses java.time.LocalDate
uses java.util.ArrayList
uses java.util.Collection
uses java.util.EnumMap
uses java.util.HashMap
uses java.util.List
uses java.util.Map
uses java.util.Optional
uses java.util.TreeMap

class PolicyRegister {

  final var _policiesByNumber : Map<String, PolicyDetail> = new HashMap<String, PolicyDetail>()
  final var _policiesByCustomer : Map<String, List<PolicyDetail>> = new HashMap<String, List<PolicyDetail>>()
  final var _policiesByVehicleType : Map<VehicleType, List<PolicyDetail>> = new EnumMap<VehicleType, List<PolicyDetail>>(VehicleType)
  final var _policiesByExpiryDate : TreeMap<LocalDate, List<PolicyDetail>> = new TreeMap<LocalDate, List<PolicyDetail>>()

  final var _premiumCalculator : PremiumCalculable

  construct(premiumCalculator : PremiumCalculable) {
    _premiumCalculator = premiumCalculator
  }

  // Policy numbers are unique
  function add(policy : PolicyDetail) {
    var number = policy.PolicyNum

    if (_policiesByNumber.containsKey(number)) {
      throw new DuplicatePolicyNumberException(
          number,
          "a policy with this number is already registered"
      )
    }

    _policiesByNumber.put(number, policy)

    var customerName = policy.Customer.CustomerName
    _policiesByCustomer.computeIfAbsent(customerName, \ key -> new ArrayList<PolicyDetail>()).add(policy)

    var vehicleType = policy.VehicleType
    _policiesByVehicleType.computeIfAbsent(vehicleType, \ key -> new ArrayList<PolicyDetail>()).add(policy)

    var expiryDate = policy.ExpiryDate
    _policiesByExpiryDate.computeIfAbsent(expiryDate, \ key -> new ArrayList<PolicyDetail>()).add(policy)
  }

  // Missing lookup is an error, NEVER returns null
  function findByNumber(number : String) : PolicyDetail {
    var policy = _policiesByNumber.get(number)

    if (policy == null) {
      throw new PolicyNotFoundException(number, "no policy with this number")
    }

    return policy
  }

  function findByCustomer(customerName : String) : List<PolicyDetail> {
    var found = _policiesByCustomer.get(customerName)
    return found == null ? new ArrayList<PolicyDetail>() : new ArrayList<PolicyDetail>(found)
  }

  function findByVehicleType(vehicleType : VehicleType) : List<PolicyDetail> {
    var found = _policiesByVehicleType.get(vehicleType)
    return found == null ? new ArrayList<PolicyDetail>() : new ArrayList<PolicyDetail>(found)
  }

  function findExpiringWithin(days : int, today : LocalDate) : List<PolicyDetail> {
    var expiringSoon = new ArrayList<PolicyDetail>()
    var cutoff = today.plusDays(days)

    for (entry in _policiesByExpiryDate.entrySet()) {
      var expiryDate = entry.Key
      if (expiryDate.isAfter(today) and not expiryDate.isAfter(cutoff)) {
        expiringSoon.addAll(entry.Value)
      }
    }

    return expiringSoon
  }

  function findSimilarPolicyHolders(policyNumber : String) : List<PolicyDetail> {
    var referencePolicy = findByNumber(policyNumber)
    var referenceCustomer = referencePolicy.Customer.CustomerName
    var referencePattern = _policiesByCustomer.get(referenceCustomer).map(\ p -> p.VehicleType).toSet()

    var similarPolicies = new ArrayList<PolicyDetail>()

    for (entry in _policiesByCustomer.entrySet()) {
      var customerName = entry.Key
      if (customerName == referenceCustomer) {
        continue
      }

      var customerPattern = entry.Value.map(\ p -> p.VehicleType).toSet()
      if (customerPattern == referencePattern) {
        similarPolicies.addAll(entry.Value)
      }
    }

    return similarPolicies
  }

  function totalPremiumByVehicleType() : Map<VehicleType, Double> {
    var totals = new EnumMap<VehicleType, Double>(VehicleType)

    for (entry in _policiesByVehicleType.entrySet()) {
      var total = entry.Value.sum(\ p -> _premiumCalculator.calculatePremium(p))
      totals.put(entry.Key, total)
    }

    return totals
  }

  // Idiomatic Gosu Collection Enhancement Queries

  function findByPolicyNumber(number : String) : Optional<PolicyDetail> {
    return Optional.ofNullable(_policiesByNumber.get(number))
  }

  function findByCustomerName(customerName : String) : List<PolicyDetail> {
    return _policiesByNumber.Values
        .where(\ policy -> policy.Customer.CustomerName == customerName)
        .toList()
  }

  function totalPremiumForVehicleType(vehicleType : VehicleType) : double {
    return _policiesByNumber.Values
        .where(\ policy -> policy.VehicleType == vehicleType)
        .sum(\ policy -> _premiumCalculator.calculatePremium(policy))
  }

  function countPoliciesByVehicleType() : Map<VehicleType, Long> {
    var counts = new HashMap<VehicleType, Long>()
    for (policy in _policiesByNumber.Values) {
      var vt = policy.VehicleType
      counts.put(vt, (counts.get(vt) ?: 0L) + 1L)
    }
    return counts
  }

  function policiesExpiringWithin(days : int, referenceDate : LocalDate) : List<PolicyDetail> {
    var cutoff = referenceDate.plusDays(days)
    return _policiesByExpiryDate.entrySet()
        .where(\ entry -> entry.Key.isAfter(referenceDate) and not entry.Key.isAfter(cutoff))
        .flatMap(\ entry -> entry.Value)
        .orderBy(\ policy -> policy.ExpiryDate)
        .toList()
  }

  function customerWithMostPolicies() : Optional<String> {
    if (_policiesByCustomer.Empty) {
      return Optional.empty<String>()
    }
    var topEntry = _policiesByCustomer.entrySet().maxBy(\ entry -> entry.Value.Count)
    return Optional.ofNullable(topEntry?.Key)
  }

  function top5ByPremium() : List<PolicyDetail> {
    var sorted = _policiesByNumber.Values
        .orderByDescending(\ policy -> _premiumCalculator.calculatePremium(policy))
        .toList()
    return sorted.subList(0, Math.min(5, sorted.Count))
  }

  property get AllPolicies() : Collection<PolicyDetail> {
    return _policiesByNumber.Values
  }

  function size() : int {
    return _policiesByNumber.Count
  }
}
