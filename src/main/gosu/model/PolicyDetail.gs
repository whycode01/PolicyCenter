package model

uses exception.IllegalStatusChangeException
uses exception.InvalidPolicyDataException
uses exception.RenewalNotAllowedException

uses java.time.LocalDate
uses java.time.temporal.ChronoUnit
uses java.util.Objects

abstract class PolicyDetail {

  abstract function getPolicyDetails() : String

  var _policyNum : String as readonly PolicyNum
  var _customer : Customer as readonly Customer
  var _vehicleType : VehicleType as readonly VehicleType
  var _previousClaimCount : int as readonly PreviousClaimCount
  var _status : PolicyStatus as readonly Status
  var _expiryDate : LocalDate as readonly ExpiryDate

  static final var RENEWAL_WINDOW_DAYS : int = 30
  static final var CLAIMS_CAP : int = 3

  // Constructor with claims history
  construct(policyNum : String,
            customer : Customer,
            vehicleType : VehicleType,
            previousClaimCount : int,
            expiryDate : LocalDate) {

    if (expiryDate == null) {
      throw new InvalidPolicyDataException(policyNum, "expiry date is missing")
    }

    _policyNum = policyNum
    _customer = customer
    _vehicleType = vehicleType
    _previousClaimCount = previousClaimCount
    _expiryDate = expiryDate
    _status = PolicyStatus.ACTIVE
  }

  // Overloaded constructor (no claim history -> defaults to 0)
  construct(policyNum : String,
            customer : Customer,
            vehicleType : VehicleType,
            expiryDate : LocalDate) {
    this(policyNum, customer, vehicleType, 0, expiryDate)
  }

  private function ensureActive(action : String) {
    if (_status != PolicyStatus.ACTIVE) {
      throw new IllegalStatusChangeException(
          _policyNum,
          "cannot ${action} a policy that is ${_status}"
      )
    }
  }

  function expire() {
    ensureActive("expire")
    _status = PolicyStatus.EXPIRED
  }

  function renew(today : LocalDate) {
    // Rule: must still be ACTIVE
    ensureActive("renew")

    // Rule: claims cap — 3 or more must go to underwriting
    if (_previousClaimCount >= CLAIMS_CAP) {
      throw new RenewalNotAllowedException(
          _policyNum,
          "${_previousClaimCount} claims on record, ${CLAIMS_CAP} or more must be referred to underwriting"
      )
    }

    // Rule: renewal window — only in the last 30 days before expiry
    var renewalOpens = _expiryDate.minusDays(RENEWAL_WINDOW_DAYS)

    if (today.isBefore(renewalOpens)) {
      var daysEarly = ChronoUnit.DAYS.between(today, renewalOpens)
      throw new RenewalNotAllowedException(
          _policyNum,
          "renewal opens on ${renewalOpens}, that is ${daysEarly} days away"
      )
    }

    _status = PolicyStatus.RENEWED
  }

  function recordClaim() {
    _previousClaimCount++
  }

  override function equals(obj : Object) : boolean {
    if (this === obj) {
      return true
    }
    if (not (obj typeis PolicyDetail)) {
      return false
    }
    return _policyNum == (obj as PolicyDetail).PolicyNum
  }

  override function hashCode() : int {
    return Objects.hash({_policyNum})
  }

  override function toString() : String {
    return "PolicyDetail{" +
        "policyNum='${_policyNum}'" +
        ", customer=${_customer}" +
        ", vehicleType=${_vehicleType}" +
        ", previousClaimCount=${_previousClaimCount}" +
        ", status=${_status}" +
        ", expiryDate=${_expiryDate}" +
        "}"
  }
}
