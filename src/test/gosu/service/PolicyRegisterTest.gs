package service

uses exception.PolicyBusinessException
uses exception.PolicyNotFoundException
uses fixtures.TestFixtures
uses model.VehicleType
uses org.junit.jupiter.api.Assertions
uses org.junit.jupiter.api.BeforeEach
uses org.junit.jupiter.api.Test

class PolicyRegisterTest {

  var _register : PolicyRegister

  @BeforeEach
  function setUp() {
    _register = TestFixtures.seededRegister()
  }

  @Test
  function findByPolicyNumber_hitAndMiss_worksWithOptional() {
    var hit = _register.findByPolicyNumber("POL-2001")
    var miss = _register.findByPolicyNumber("POL-9999")

    Assertions.assertTrue(hit.Present)
    Assertions.assertEquals("POL-2001", hit.get().PolicyNum)
    Assertions.assertTrue(miss.Empty)
  }

  @Test
  function countPoliciesByVehicleType_groupsFixedDatasetCorrectly() {
    var counts = _register.countPoliciesByVehicleType()
    Assertions.assertEquals(3L, counts.get(VehicleType.CAR))
    Assertions.assertEquals(2L, counts.get(VehicleType.BIKE))
    Assertions.assertEquals(1L, counts.get(VehicleType.TRUCK))
  }

  @Test
  function policiesExpiringWithin16DaysOfReferenceDate_returnsExpectedPolicies() {
    var expiring = _register.policiesExpiringWithin(16, TestFixtures.REFERENCE_DATE)
    Assertions.assertEquals(3, expiring.Count)
    Assertions.assertEquals("POL-2001", expiring.get(0).PolicyNum)
    Assertions.assertEquals("POL-2003", expiring.get(1).PolicyNum)
    Assertions.assertEquals("POL-2005", expiring.get(2).PolicyNum)
  }

  @Test
  function exceptionHierarchy_duplicateNumberIsUnchecked_and_missingNumberIsChecked() {
    Assertions.assertThrows(PolicyBusinessException, \ -> _register.add(TestFixtures.pol2001()))
    Assertions.assertThrows(PolicyNotFoundException, \ -> _register.findByNumber("POL-9999"))
  }
}
