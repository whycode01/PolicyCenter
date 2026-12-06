# PolicyCenter (Gosu Edition)

A complete idiomatic migration of the Java **PolicyCenter** console application into **Gosu** (Guidewire's JVM programming language).

## Project Structure

```text
PolicyCenter-Gosu/
├── pom.xml                                  # Maven build configuration (OpenGosu 1.18 + JUnit 5)
├── README.md                                # Setup, build, and execution guide
├── src/
│   └── main/
│       └── gosu/
│           ├── PremiumCalculator.gsp        # Standalone interactive console script
│           ├── app/
│           │   ├── ExceptionDemo.gs         # Business rule & exception hierarchy demo
│           │   ├── PremiumCalculatorApp.gs  # Full interactive menu-driven console app
│           │   └── StreamPractice.gs        # Idiomatic Gosu block/collection anagram utility
│           ├── exception/
│           │   ├── DuplicatePolicyNumberException.gs
│           │   ├── IllegalStatusChangeException.gs
│           │   ├── InvalidPolicyDataException.gs
│           │   ├── PolicyBusinessException.gs
│           │   ├── PolicyNotFoundException.gs
│           │   └── RenewalNotAllowedException.gs
│           ├── model/
│           │   ├── BikePolicy.gs
│           │   ├── CarPolicy.gs
│           │   ├── Customer.gs
│           │   ├── PolicyDetail.gs
│           │   ├── PolicyStatus.gs
│           │   ├── TruckPolicy.gs
│           │   └── VehicleType.gs
│           └── service/
│               ├── NoClaimBonusCalculator.gs
│               ├── PolicyFactory.gs
│               ├── PolicyRegister.gs
│               ├── PolicyValidator.gs
│               ├── PremiumCalculable.gs
│               └── StandardPremiumCalculator.gs
└── src/
    └── test/
        └── gosu/
            ├── fixtures/
            │   └── TestFixtures.gs
            └── service/
                ├── NoClaimBonusCalculatorTest.gs
                ├── PolicyRegisterTest.gs
                ├── PolicyValidatorTest.gs
                └── StandardPremiumCalculatorTest.gs
```

## How to Run

### Option 1: Using Maven (Recommended - Zero Manual JAR Setup)
Make sure **JDK 11 or JDK 17** and **Maven** are installed:

```bash
# 1. Run the JUnit 5 test suite
mvn test

# 2. Run the main interactive PolicyCenter console application
mvn exec:java -Dexec.mainClass="app.PremiumCalculatorApp"

# 3. Run the Exception Handling Demo
mvn exec:java -Dexec.mainClass="app.ExceptionDemo"

# 4. Run StreamPractice (Gosu Collections Demo)
mvn exec:java -Dexec.mainClass="app.StreamPractice"
```

### Option 2: IntelliJ IDEA with Gosu Plugin
1. Install the **Gosu** plugin in IntelliJ IDEA (`Settings -> Plugins -> Marketplace -> Gosu`).
2. Open `PolicyCenter-Gosu` as a Maven project (`pom.xml`).
3. Right-click `app.PremiumCalculatorApp` (or `app.ExceptionDemo`) and select **Run 'PremiumCalculatorApp.main()'**.
4. Right-click `src/test/gosu` and select **Run 'All Tests'**.
