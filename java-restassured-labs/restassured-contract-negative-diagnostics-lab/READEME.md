# Lab 04 — Contract Testing, Negative Testing & Diagnostics

**Java | REST Assured | TestNG | JSON Schema | Hamcrest | Jackson | Maven**

## 1. Overview

This laboratory is the fourth and final REST Assured laboratory within my SDET Engineering Labs initiative, focused on strengthening test automation skills through practical experimentation, software engineering principles, and failure analysis.

Building upon the architecture, authentication, CRUD operations, and resource lifecycle management implemented in previous laboratories, this exercise introduces response contract validation, negative testing, boundary value analysis, data-driven testing, and failure diagnostics.

The primary focus is not simply increasing the number of automated tests, but improving the reliability of their validations and the quality of the evidence produced during execution.

### Main Question

**How can we design API automation that detects contract violations, investigates unexpected application behavior, and provides meaningful diagnostic information when failures occur?**

### Learning Objectives

- Implement reusable JSON Schema contracts.
- Differentiate HTTP, structural, and business validations.
- Verify that validation mechanisms detect intentional contract violations.
- Investigate application behavior when invalid data is submitted.
- Apply boundary value analysis based on explicit or hypothetical requirements.
- Reduce duplicated test implementation through data-driven testing.
- Preserve test isolation and automated resource cleanup.
- Configure conditional logging.
- Distinguish different categories of automation failures.

---

## 2. Test Application

**Application:** Restful-Booker

**Base URL:** https://restful-booker.herokuapp.com

**API Documentation:** https://restful-booker.herokuapp.com/apidoc/index.html

Restful-Booker is a public API designed for practicing API testing through hotel reservation management.

The same application used throughout the previous three laboratories was retained to focus on new testing techniques rather than rebuilding existing infrastructure.

### Endpoints Used

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth` | Obtain authentication credentials |
| GET | `/booking` | Validate collection contracts |
| GET | `/booking/{id}` | Validate individual booking contracts and resource state |
| POST | `/booking` | Validate creation contracts and explore invalid inputs |
| PUT | `/booking/{id}` | Investigate invalid resource updates |
| DELETE | `/booking/{id}` | Perform automated resource cleanup |

---

## 3. Technologies Used

| Technology | Responsibility |
|---|---|
| Java | Test implementation and diagnostic experiments |
| REST Assured | HTTP communication and response validation |
| TestNG | Test execution, assertions, parameterization, and lifecycle management |
| JSON Schema Draft 4 | Structural contract definition |
| Hamcrest | Declarative matcher-based assertions |
| Jackson | JSON serialization and deserialization |
| JSONPath | Dynamic response data extraction |
| Maven | Dependency management and test execution |
| Java ServerSocket | Local transport failure simulation |

### JSON Schema Dependency

The REST Assured JSON Schema validation module was introduced to support structural validation.

```xml
<dependency>
    <groupId>io.rest-assured</groupId>
    <artifactId>json-schema-validator</artifactId>
    <version>${rest-assured.version}</version>
    <scope>test</scope>
</dependency>
```

The validator version should match the REST Assured version used by the project.

---

## 4. Project Architecture

The architecture established in previous laboratories was extended without introducing unnecessary framework-level abstractions.

### Representative Project Structure

```text
restassured-contract-negative-diagnostics-lab/
│
├── pom.xml
│
└── src/test/
    │
    ├── java/
    │   ├── clients/
    │   │   ├── AuthClient.java
    │   │   └── BookingClient.java
    │   │
    │   ├── config/
    │   │   └── ApiSpecifications.java
    │   │
    │   ├── models/
    │   │   ├── AuthPayload.java
    │   │   ├── BookingRequest.java
    │   │   ├── BookingDates.java
    │   │   └── BookingCreatedResponse.java
    │   │
    │   └── tests/
    │       ├── BookingContractTests.java
    │       ├── BookingNegativeTests.java
    │       │
    │       └── experiments/
    │           ├── SchemaValidationExperiments.java
    │           └── DiagnosticsTests.java
    │
    └── resources/
        └── schemas/
            ├── booking-list-schema.json
            ├── booking-schema.json
            ├── booking-created-schema.json
            └── booking-list-schema-additional-properties.json
```

### Component Responsibilities

| Component | Responsibility |
|---|---|
| API Clients | Execute HTTP operations and return raw responses |
| ApiSpecifications | Provide reusable HTTP configuration and validation expectations |
| Models | Represent correctly typed request and response data |
| BookingContractTests | Validate API response contracts |
| BookingNegativeTests | Investigate invalid inputs and unexpected resource modifications |
| SchemaValidationExperiments | Verify the behavior of JSON Schema validation |
| DiagnosticsTests | Reproduce and analyze intentional automation failures |
| JSON Schema files | Define reusable structural expectations |

API clients continue returning raw `Response` objects, allowing individual tests to determine the appropriate expectations for each scenario.

---

## 5. Experiment A — Understanding API Contracts

### Objective

Understand the different levels of API validation and why they complement rather than replace one another.

### Level 1 — HTTP Validation

Validates communication-level expectations such as status codes and response headers.

```java
response.then()
        .statusCode(200)
        .contentType(ContentType.JSON);
```

### Level 2 — Schema Validation

Validates the structure, required properties, and data types of the response.

```java
response.then()
        .body(matchesJsonSchemaInClasspath("schemas/booking-schema.json"));
```

### Level 3 — Business Validation

Validates the actual values and behavior expected by a particular scenario.

```java
Assert.assertEquals(actualBooking.getTotalprice(), expectedBooking.getTotalprice());
```

### Identified Limitation

Consider a booking created with an expected price of `250`, where the API returns `500`.

| Validation | Result |
|---|---|
| HTTP 200 | PASS |
| JSON Schema expecting an integer | PASS |
| Business validation expecting 250 | FAIL |

A structurally valid response does not necessarily contain the correct business information.

JSON Schema can express value restrictions, but a reusable structural contract does not replace scenario-specific business assertions.

**Key takeaway:** Reliable API automation requires multiple complementary levels of validation.

---

## 6. Experiment B — Collection Schema Validation

### Objective

Replace repetitive manual type assertions with a declarative and reusable JSON Schema.

### Implementation

File: `booking-list-schema.json`

```json
{
  "$schema": "http://json-schema.org/draft-04/schema#",
  "title": "BookingIdsResponse",
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "bookingid": {
        "type": "integer",
        "minimum": 1
      }
    },
    "required": ["bookingid"],
    "additionalProperties": false
  }
}
```

### REST Assured Integration

```java
@Test(description = "Get all bookings and verify Response Contract")
public void getAllBookingsAndResponseContract() {

    Response response = bookingClient.getAllBookings();

    response.then()
            .spec(apiSpecifications.successfulJsonResponse())
            .body(matchesJsonSchemaInClasspath("schemas/booking-list-schema.json"));
}
```

### Schema Design Decisions

| Keyword | Purpose |
|---|---|
| `type` | Defines the expected JSON data type |
| `properties` | Defines restrictions for object properties |
| `required` | Identifies mandatory properties |
| `items` | Defines restrictions for array elements |
| `minimum` | Establishes a numeric lower boundary |
| `additionalProperties` | Controls whether undeclared properties are permitted |

An empty array remains structurally valid because the schema does not establish a minimum collection size.

The positive identifier requirement is a laboratory expectation and should not automatically be interpreted as a formally documented provider guarantee.

### Manual Validation vs JSON Schema

The previous implementation required manually iterating through the response collection.

```java
for (Map<String, Object> booking : bookings) {
    Assert.assertTrue(booking.get("bookingid") instanceof Number);
}
```

JSON Schema moves these restrictions into a declarative contract.

This does not eliminate the need to inspect the collection internally, nor does it guarantee improved execution performance.

The principal advantages are maintainability, consistency, reusability, and reduced implementation complexity.

**Key takeaway:** Declarative validation improves how expectations are defined and maintained, not necessarily how quickly they execute.

---

## 7. Experiment C — Nested Objects and Schema Reusability

### Objective

Validate complex JSON structures while avoiding unnecessary duplication between response contracts.

### Booking Response Structure

```json
{
  "firstname": "Alex",
  "lastname": "Smith",
  "totalprice": 250,
  "depositpaid": true,
  "bookingdates": {
    "checkin": "2026-12-10",
    "checkout": "2026-12-15"
  },
  "additionalneeds": "Breakfast"
}
```

The booking schema defines primitive properties, required fields, and nested object restrictions.

### Optional vs Nullable Properties

An important distinction was established:

- An optional property may be absent from the document.
- A nullable property may explicitly contain a `null` value.
- An empty string represents a present string containing no characters.

For example:

```json
"additionalneeds": {
  "type": "string"
}
```

When this property is excluded from the `required` array, it remains optional while still requiring a string when present.

Allowing both strings and null values would require a different type restriction:

```json
"type": ["string", "null"]
```

### Date Validation

The initial implementation investigated:

```json
"format": "date"
```

However, the selected schema version was Draft 4, which does not standardize `date` as a built-in format.

A compatible structural alternative is:

```json
"checkin": {
  "type": "string",
  "pattern": "^[0-9]{4}-[0-9]{2}-[0-9]{2}$"
}
```

This pattern validates the expected representation, but does not guarantee that the date exists.

| Value | Pattern Validation | Calendar Validation |
|---|---|---|
| 2026-12-10 | Valid | Valid |
| 10/12/2026 | Invalid | Depends on the selected parser |
| 2026-99-99 | Valid | Invalid |
| 2026-02-30 | Valid | Invalid |

Calendar validation can be performed separately using Java's `LocalDate` when required.

### Reusable Contracts with `$ref`

The booking creation response contains an identifier and a nested booking object.

Rather than duplicating the complete booking schema, the creation contract references the existing definition.

File: `booking-created-schema.json`

```json
{
  "$schema": "http://json-schema.org/draft-04/schema#",
  "title": "CreatedBookingResponse",
  "type": "object",
  "properties": {
    "bookingid": {
      "type": "integer",
      "minimum": 1
    },
    "booking": {
      "$ref": "booking-schema.json"
    }
  },
  "required": ["bookingid", "booking"]
}
```

### Contract Relationship

```text
GET /booking/{id}
        │
        ▼
booking-schema.json
        ▲
        │ $ref
booking-created-schema.json
        ▲
        │
POST /booking
```

The referenced schema successfully resolved in the laboratory environment.

Reusability improves maintainability, but also introduces a dependency: modifications to the shared schema affect every contract referencing it.

**Key takeaway:** Shared contracts should be reused when the represented structures have genuinely compatible requirements.

---

## 8. Experiment D — Validating the Validation Mechanism

### Objective

Demonstrate that JSON Schema validation detects incompatible documents instead of merely accepting successful API responses.

Local JSON documents were used to isolate validation behavior from the availability and behavior of Restful-Booker.

### Experiment Implementation

```java
String invalidJson = """
        [
            {
                "bookingid": "101"
            }
        ]
        """;

assertThat(invalidJson, not(matchesJsonSchemaInClasspath("schemas/booking-list-schema.json")));
```

The `not()` matcher inverts the expected matching result.

### Matcher Behavior

| JSON Document | Matcher | Expected Test Result |
|---|---|---|
| Valid | Direct matcher | PASS |
| Invalid | Direct matcher | FAIL |
| Valid | Negated matcher | FAIL |
| Invalid | Negated matcher | PASS |

### Contract Violation Experiments

| Experiment | Modification |
|---|---|
| Missing required property | Remove `bookingid` |
| Invalid data type | Replace an integer with a string |
| Invalid nested object | Remove `checkout` from `bookingdates` |
| Unexpected property | Add an undeclared `status` property |
| Invalid referenced object | Replace nested `totalprice` with a string |
| Flexible contract | Allow an additional property |
| Date format investigation | Submit incompatible date representations |

### Identified Problem — Multiple Violations in a Single Experiment

An initial experiment intended to verify a missing required property used:

```json
[
  {
    "stringNumber": "101"
  }
]
```

However, this document violated two restrictions:

- The required `bookingid` property was missing.
- An undeclared property was present.

A passing negative test could not independently demonstrate which restriction caused the rejection.

The experiment was corrected to:

```json
[
  {}
]
```

This isolates the missing required property.

### Identified Problem — Invalid Test Data That Was Actually Valid

Another experiment intended to verify `$ref` supplied:

```json
"totalprice": 111
```

This value complied with the integer restriction.

The experiment was corrected to:

```json
"totalprice": "111"
```

A positive control using a valid document was also identified as necessary to confirm that the referenced contract could accept correct data.

### Findings

Negative matcher assertions can produce misleading results if the input violates unrelated restrictions or if the expected behavior is incorrectly defined.

A validator that rejects every document could make all negated assertions pass.

**Key takeaway:** Test the validation mechanism with both positive and negative controls, and isolate the specific restriction being evaluated.

---

## 9. Experiment E — Strict vs Flexible Contracts

### Objective

Understand how schema strictness affects compatibility and maintainability.

Consider the following response:

```json
[
  {
    "bookingid": 101,
    "status": "confirmed"
  }
]
```

### Strict Contract

```json
"additionalProperties": false
```

Expected behavior: the document is rejected because `status` is not defined.

### Flexible Contract

```json
"additionalProperties": true
```

Expected behavior: the document is accepted, provided all other restrictions are satisfied.

### Comparative Validation

```java
assertThat(json, not(matchesJsonSchemaInClasspath("schemas/booking-list-schema.json")));

assertThat(json, matchesJsonSchemaInClasspath("schemas/booking-list-schema-additional-properties.json"));
```

### Engineering Considerations

| Strict Contract | Flexible Contract |
|---|---|
| Detects unexpected properties | Allows additive changes |
| Provides stronger structural restrictions | Can improve compatibility |
| May reject harmless extensions | May overlook undeclared properties |
| Appropriate for closed contracts | Appropriate for extensible contracts |

Adding a property does not necessarily constitute a breaking change. Compatibility depends on the API contract and consumer expectations.

**Key takeaway:** Contract strictness should reflect actual compatibility requirements rather than an assumption that stricter validation is always better.

---

## 10. Experiment F — Negative Testing and Boundary Value Analysis

### Objective

Investigate how the application responds to invalid or potentially incompatible request data.

### Client Design

The existing `BookingRequest` model represents correctly typed booking data.

However, its field types prevent the construction of some deliberately incompatible payloads.

For example:

```java
private int totalprice;
```

This field cannot directly represent a boolean value.

To support negative testing, method overloading was introduced.

```java
public Response createBooking(BookingRequest bookingPayload)
```

```java
public Response createBooking(String bookingPayload)
```

A corresponding overload was introduced for PUT operations.

Using raw JSON strings provides direct control over the request payload without compromising the type safety of the existing models.

### Negative Testing Scenarios

| ID | Scenario | Input Modification |
|---|---|---|
| NEG-01 | Missing firstname | Remove `firstname` |
| NEG-02 | Invalid price type | `totalprice: true` |
| NEG-03 | Empty firstname | `firstname: ""` |
| NEG-04 | Negative price | `totalprice: -1` |
| NEG-05 | Zero price | `totalprice: 0` |
| NEG-06 | Positive boundary value | `totalprice: 1` |
| NEG-07 | Invalid date range | Checkout earlier than checkin |

Each scenario modifies a specific condition while preserving the remaining baseline properties.

### Boundary Value Analysis

The values `-1`, `0`, and `1` were selected to investigate a hypothetical minimum price boundary around zero.

```text
Below boundary     Boundary     Above boundary
      -1              0               1
```

The minimum price requirement was not established by a confirmed business specification.

Consequently, these experiments investigate application behavior rather than assert an undocumented business rule.

**Key takeaway:** Boundary value analysis requires meaningful boundaries derived from requirements. Hypothetical boundaries should be explicitly identified as exploratory.

---

## 11. Negative Testing — Observed Results

The following results were obtained during the laboratory executions.

Scenario identifiers follow the original experiment definitions.

| Scenario | HTTP Status | Observed Behavior |
|---|---:|---|
| Missing firstname | 500 | Internal Server Error |
| Invalid price type | 200 | Boolean price returned as null |
| Empty firstname | 200 | Empty string accepted |
| Negative price | 200 | Negative price accepted |
| Zero price | 200 | Zero price accepted |
| Positive price | 200 | Positive price accepted |
| Invalid date range | 200 | Reversed dates accepted |

### Finding 1 — Missing Required Input

Removing `firstname` produced:

```text
Status code: 500
Content-Type: text/plain; charset=utf-8
Body: Internal Server Error
```

An internal server error does not demonstrate controlled input rejection.

The response did not contain a recoverable booking identifier. Resource creation therefore remained unconfirmed rather than conclusively absent.

### Finding 2 — Unexpected Type Conversion

The request contained:

```json
"totalprice": true
```

The response contained:

```json
"totalprice": null
```

The operation returned HTTP 200 and a booking identifier.

This behavior was reproduced in subsequent executions.

The returned null value is incompatible with the laboratory's JSON Schema, which defines `totalprice` as an integer.

### Finding 3 — Potential Business Rule Violations

The application accepted:

- Empty first names.
- Negative prices.
- Zero prices.
- Checkout dates preceding checkin dates.

These behaviors were recorded as exploratory findings.

Without confirmed business requirements, they should not automatically be classified as confirmed functional defects.

### Finding 4 — Non-Reproducible Price Modification

An initial invalid-date-range experiment returned a price of `0` despite the request containing `250`.

A subsequent execution using the same intended payload returned the original price of `250`.

| Property | Initial Request | First Response | Subsequent Response |
|---|---|---|---|
| totalprice | 250 | 0 | 250 |
| checkin | 2026-12-10 | 2026-12-10 | 2026-12-10 |
| checkout | 2026-12-01 | 2026-12-01 | 2026-12-01 |

The unexpected price modification was not reproduced.

No confirmed causal relationship between the reversed dates and the price modification was established.

**Key takeaway:** Observed behavior, reproducible evidence, and confirmed requirements must remain separate when reporting potential defects.

---

## 12. Experiment G — Resource Management for Negative Tests

### Objective

Ensure that resources created unexpectedly during negative testing can still be identified and cleaned up.

### Initial Problem

The first implementation attempted to extract the booking identifier regardless of the response type.

```java
bookingId = response.path("bookingid");
```

However, negative API responses may contain plain text or HTML instead of JSON.

Attempting to parse such responses could introduce an automation failure unrelated to the application behavior being investigated.

### Content-Type Handling

Another initial implementation compared:

```java
Assert.assertEquals(response.contentType(), ContentType.JSON);
```

The response Content-Type contained additional information:

```text
application/json; charset=utf-8
```

Moreover, a String was being compared against a `ContentType` enum.

The resource registration method required conditional control flow instead of an assertion.

### Improved Implementation

```java
private void registerCreatedBooking(Response response) {

    String contentType = response.contentType();

    if (contentType == null ||v!contentType.split(";", 2)[0].trim().equalsIgnoreCase("application/json")) {

        System.out.println("[RESOURCE] Response is not JSON. " + "Booking ID unknown."        );

        return;
    }

    Object id = response.jsonPath().get("bookingid");

    if (id instanceof Integer generatedId && generatedId > 0) {

        this.bookingId = generatedId;

        System.out.println("[RESOURCE] Booking registered: " + bookingId);

    } else {

        System.out.println("[RESOURCE] No valid booking ID returned.");

    }
}
```

### Resource Registration Strategy

```text
Execute API request
        │
        ▼
Inspect Content-Type
        │
        ├── Non-JSON response
        │       └── Resource identifier unknown
        │
        └── JSON response
                │
                ▼
        Extract booking identifier
                │
                ├── Valid ID → Register for cleanup
                │
                └── Missing or invalid ID → Record evidence
```

The method deliberately avoids requiring HTTP 200 before attempting resource registration.

This allows resources to be tracked even when the application behaves unexpectedly.

### Automated Cleanup

The lifecycle management strategy from Lab 03 was reused.

```java
@AfterMethod(alwaysRun = true)
public void cleanUp() {

    if (bookingId <= 0) {
        return;
    }

    Assert.assertNotNull(token, "Cleanup token is missing");

    Assert.assertFalse(token.isBlank(), "Cleanup token is blank");

    Response deleteResponse = bookingClient.deleteBooking(bookingId, token);

    Assert.assertEquals(deleteResponse.statusCode(), 201,"Cleanup failed for booking ID: " + bookingId);

    Response retrievedBooking =bookingClient.getBookingById(bookingId);

    Assert.assertEquals(retrievedBooking.statusCode(), 404, "Booking still accessible after cleanup: " + bookingId);

    System.out.println("[CLEANUP] Booking " + bookingId + " deleted");

    bookingId = 0;
}
```

### Limitations

The resource registration strategy remains dependent on receiving a recoverable identifier.

A malformed JSON response, missing identifier, or unexpected identifier representation may prevent resource tracking.

The absence of an identifier does not guarantee that no resource was created.

**Key takeaway:** Negative testing requires resource management that accounts for unexpected successful operations.

---

## 13. Experiment H — Negative PUT and Data Integrity

### Objective

Determine whether submitting an incompatible data type can modify an existing resource that initially contains valid information.

### Test Flow

```text
POST /auth
    │
    ▼
Create valid booking
    │
    ▼
Register booking identifier
    │
    ▼
GET original resource state
    │
    ▼
PUT with incompatible totalprice
    │
    ▼
GET resulting resource state
    │
    ▼
Compare before and after
    │
    ▼
Automated cleanup
```

Unlike the unauthorized update scenario from Lab 03, this experiment uses valid authentication.

The purpose is to investigate input validation rather than access control.

### Original State

```json
"totalprice": 250
```

### Invalid Update Payload

```json
"totalprice": true
```

### Observed Result

```text
[RESOURCE] Booking registered: 1244

PUT Status: 200

PUT Body:
{
  "firstname": "Alex",
  "lastname": "Smith",
  "totalprice": null,
  "depositpaid": true,
  "bookingdates": {
    "checkin": "2026-12-10",
    "checkout": "2026-12-15"
  },
  "additionalneeds": "Breakfast"
}

[CLEANUP] Booking 1244 deleted
```

### State Comparison

| Property | Before PUT | After PUT |
|---|---|---|
| firstname | Alex | Alex |
| lastname | Smith | Smith |
| totalprice | 250 | null |
| depositpaid | true | true |
| checkin | 2026-12-10 | 2026-12-10 |
| checkout | 2026-12-15 | 2026-12-15 |
| additionalneeds | Breakfast | Breakfast |

The null value was also present in the subsequent GET response.

This demonstrates that the modification was externally observable beyond the immediate update response.

It does not establish the internal storage representation or implementation-level root cause.

### Findings

The behavior previously identified in POST was reproduced through PUT:

- An incompatible input type was accepted.
- HTTP 200 was returned.
- The original valid price was replaced with an externally observable null value.
- The affected resource was successfully cleaned up.

**Key takeaway:** Negative update scenarios should investigate both the immediate response and the resulting resource state.

---

## 14. Experiment I — Preserving Evidence During Deserialization

### Objective

Understand how object mapping can transform response values and potentially hide relevant diagnostic information.

### Identified Risk

The existing booking model contains:

```java
private int totalprice;
```

However, the API returned:

```json
"totalprice": null
```

Java primitive types cannot represent null values.

Depending on the Jackson version and deserialization configuration, mapping this response to a primitive integer may produce a default value of `0` or a deserialization exception.

### Comparison

| Representation | Possible Result |
|---|---|
| Raw JSON | null |
| Java primitive `int` | 0 or deserialization failure |
| Java wrapper `Integer` | null |
| Map-based extraction | null |

### Diagnostic Strategy

Instead of relying exclusively on the POJO representation, the Negative PUT experiment captured the response as a map.

```java
Map<String, Object> originalState = originalResponse.jsonPath().getMap("$");
```

```java
Map<String, Object> currentState = retrievedBooking.jsonPath().getMap("$");
```

This allowed the original and resulting states to be compared without converting the null value into a primitive default value.

It also supports distinguishing an absent property from an explicitly null property:

```java
currentState.containsKey("totalprice");
currentState.get("totalprice");
```

### Why This Matters

A defect report stating that the API changed the booking price to zero would be inaccurate if the server returned null and the automation's deserialization process introduced the zero.

No unnecessary changes were made to the existing POJO solely for this investigation.

**Key takeaway:** Select a response representation that preserves the evidence required by the scenario being investigated.

---

## 15. Experiment J — Data-Driven Testing

### Objective

Reduce duplicated execution logic without reducing the number of scenarios evaluated.

### Initial Implementation

Seven individual methods repeated the same operations:

```text
Authenticate
    │
    ▼
Submit payload
    │
    ▼
Register resource
    │
    ▼
Capture response evidence
    │
    ▼
Cleanup
```

Only the request payload and scenario description changed.

### DataProvider Implementation

TestNG's `@DataProvider` was introduced to parameterize the experiments.

```java
@DataProvider(name = "bookingPayloads", parallel = false)
public Object[][] bookingPayloads() {

    // Define individual JSON payloads.

    return new Object[][] {
        {"NEG-01 - Missing firstname", missingFirstnamePayload},
        {"NEG-02 - Invalid price type", invalidPriceTypePayload},
        {"NEG-03 - Empty firstname", emptyFirstnamePayload},
        {"NEG-04 - Negative price", negativePricePayload},
        {"NEG-05 - Zero price", zeroPricePayload},
        {"NEG-06 - Positive price", positivePricePayload},
        {"NEG-07 - Invalid date range", invalidDateRangePayload}
    };
}
```

The scenario identifiers above preserve the original experiment mapping.

### Parameterized Test

```java
@Test(dataProvider = "bookingPayloads")
public void exploreBookingInput(String scenario, String payload) {

    System.out.println("[SCENARIO] " + scenario);

    authenticateUser();

    Response response = bookingClient.createBooking(payload);

    registerCreatedBooking(response);

    System.out.println("[RESPONSE] Status code: " + response.statusCode());

    System.out.println("[RESPONSE] Content-Type: " + response.getContentType());

    System.out.println("[RESPONSE] Body: " + response.body().asString());

    System.out.println("[RESPONSE] Is there a bookingId: " + (bookingId > 0));
}
```

Printing the scenario identifier before execution improves traceability when authentication or HTTP communication fails.

### Refactoring Results

| Metric | Before | After |
|---|---:|---:|
| POST test methods | 7 | 1 |
| POST test invocations | 7 | 7 |
| Repeated execution implementations | 7 | 1 |

Reduction in POST test methods:

```text
(7 - 1) / 7 × 100 = 85.7%
```

This represents a reduction in the number of test methods, not a measured reduction in total lines of code.

All seven exploratory scenarios were retained.

### Resource Isolation

Every DataProvider invocation executes its own test lifecycle.

```text
@BeforeMethod → Test invocation → @AfterMethod
```

Parallel execution was deliberately disabled.

The current implementation uses mutable instance attributes such as:

```java
private int bookingId;
private String token;
```

Concurrent execution on the same instance could cause one invocation to overwrite another invocation's resource identifier or authentication state.

**Key takeaway:** Data-driven testing reduces implementation duplication, while isolation and scenario coverage must be preserved independently.

---

## 16. Exploratory Testing vs Functional Validation

### Objective

Distinguish documenting current application behavior from verifying required application behavior.

The parameterized test intentionally records responses without automatically asserting that every observed HTTP status is correct.

For example:

```java
Assert.assertEquals(response.statusCode(), 200);
```

would be inappropriate for an invalid input if HTTP 200 merely represents the application's current unexpected behavior.

### Testing Strategy Comparison

| Exploratory Testing | Characterization Testing | Functional Validation |
|---|---|---|
| Investigates application behavior | Captures established behavior through assertions | Verifies required behavior |
| Records unexpected outcomes | Detects changes to the baseline | Detects violations of expectations |
| Useful when requirements are incomplete | Useful when preserving existing behavior | Useful when requirements are established |

If Restful-Booker begins rejecting boolean prices with an appropriate client error response, the exploratory experiment should record the new behavior.

A characterization test asserting the previous HTTP 200 behavior might fail, while a functional test expecting rejection could begin passing.

### Observed Execution Results

```text
===============================================
Default Suite
Total tests run: 7, Passes: 7, Failures: 0, Skips: 0
===============================================
```

Six booking identifiers were recovered and six successful cleanup operations were reported.

The remaining scenario returned HTTP 500 without a recoverable identifier.

### Important Interpretation

The seven passing TestNG invocations do not demonstrate that all seven application behaviors were functionally correct.

They demonstrate that the exploratory execution and associated automation mechanisms completed without reported test failures.

**Key takeaway:** Recording an application behavior does not automatically establish it as an acceptable requirement.

---

## 17. Experiment K — Centralized Logging Configuration

### Objective

Provide meaningful HTTP diagnostic information when REST Assured validations fail.

### Implementation

Conditional logging was introduced through `ApiSpecifications`.

```java
public RequestSpecification setUpRequest() {

    RequestSpecBuilder builder = new RequestSpecBuilder();

    LogConfig logConfig = LogConfig.logConfig()
            .enableLoggingOfRequestAndResponseIfValidationFails()
            .enablePrettyPrinting(true);

    builder.setBaseUri("https://restful-booker.herokuapp.com");

    builder.setAccept("application/json");

    builder.setConfig(RestAssuredConfig.config()
                    .logConfig(logConfig));

    return builder.build();
}
```

This centralizes the logging configuration instead of adding unconditional logging to every API client method.

### Available Logging Strategies

| Method | Purpose |
|---|---|
| `.log().all()` | Log available request or response details |
| `.log().body()` | Log message content |
| `.log().headers()` | Log HTTP headers |
| `.log().statusLine()` | Log the response status line |
| `.log().ifValidationFails()` | Log information after REST Assured validation failures |

### Identified Limitation — Excessive Logging

The diagnostic execution generated more than twelve thousand lines of console output, largely because complete booking collections were repeatedly logged.

This demonstrated that conditional logging does not necessarily guarantee concise diagnostic information.

### Identified Security Risk — Sensitive Data Exposure

An authenticated DELETE experiment exposed its authentication cookie in the request logs.

Sanitized representation:

```text
Request method: DELETE
Request URI: https://restful-booker.herokuapp.com/booking/{id}
Cookies: token=[REDACTED]
```

Although the laboratory uses public demonstration credentials, the same logging configuration could expose sensitive information in an enterprise environment.

### Recommended Logging Strategy

Restrict complete logging to controlled, non-sensitive diagnostic scenarios.

For authenticated operations, use a more restrictive configuration, for example:

```java
LogConfig.logConfig()
        .enableLoggingOfRequestAndResponseIfValidationFails(
                LogDetail.HEADERS
        )
        .blacklistHeader("Authorization")
        .blacklistHeader("Cookie")
        .blacklistHeader("Set-Cookie");
```

Header blacklisting alone does not guarantee that sensitive information is removed from message bodies, query parameters, or independently logged cookie information.

The implementation of comprehensive redaction remains outside the laboratory scope.

**Key takeaway:** Diagnostic information must be useful, appropriately scoped, and safe to retain.

---

## 18. Experiment L — Failure Diagnosis

### Objective

Reproduce different categories of failures and determine which component of the automation produced them.

### DIAG-01 — HTTP Validation Failure

A deliberately incorrect status code was introduced.

```java
response.then()
        .statusCode(400);
```

Observed result:

```text
java.lang.AssertionError: 1 expectation failed.
Expected status code <400> but was <200>.
```

REST Assured produced request and response logs.

**Classification:** HTTP expectation failure caused by an intentionally incorrect test assertion.

### DIAG-02 — Contract Validation Failure

An object schema was intentionally applied to an endpoint returning an array.

```java
response.then()
        .body(matchesJsonSchemaInClasspath("schemas/booking-schema.json"));
```

Observed diagnostic excerpt:

```text
keyword: "type"
found: "array"
expected: ["object"]
```

**Classification:** Structural validation failure caused by selecting an incompatible schema.

This experiment demonstrates that a schema failure does not automatically indicate an application defect.

### DIAG-03 — Business Assertion Failure

An intentionally incorrect expected name was introduced using TestNG.

```java
Assert.assertEquals(extractedName, "Bernardo");
```

Observed result:

```text
java.lang.AssertionError:
Expected :Bernardo
Actual   :Mary
```

The assertion failure was reported without automatically triggering REST Assured's conditional HTTP logging.

This experiment depends on existing shared booking data and is therefore not completely deterministic.

**Classification:** Business assertion failure.

### DIAG-04 — Transport Failure

A local connection failure was simulated using a dynamically allocated port.

```java
private int getUnusedPort() throws IOException {

    try (ServerSocket socket = new ServerSocket(0)) {
        socket.setReuseAddress(true);
        return socket.getLocalPort();
    }
}
```

Short HTTP client timeouts were configured.

```java
RestAssuredConfig config = RestAssured.config()
        .httpClient(HttpClientConfig.httpClientConfig()
                .setParam("http.connection.timeout", 100)
                .setParam("http.socket.timeout", 100)
                .setParam("http.connection-manager.timeout", 100L));
```

The transport exception was explicitly expected.

```java
assertThrows(ConnectException.class, () -> {

    given()
            .config(config)
            .baseUri("http://127.0.0.1")
            .port(unusedPort)
        .when()
            .get("/api/test");
});
```

The experiment passed because the expected connection exception occurred.

Unlike an HTTP assertion failure, the transport failure occurred before a usable HTTP response was received.

A limitation remains: another process could acquire the selected port after the socket is closed.

**Classification:** Expected transport exception.

### DIAG-05 — Test Failure vs Configuration Failure

The initial experiment executed a DELETE operation and deliberately expected an incorrect status code.

```java
Response deleteResponse = bookingClient.deleteBooking(bookingId, token);

deleteResponse.then()
        .statusCode(400);
```

Observed result:

```text
HTTP/1.1 201 Created

Expected status code <400> but was <201>.
```

However, the assertion was located inside a method annotated with `@Test`.

Consequently, TestNG classified the failure as a test failure rather than a configuration failure.

The operation returned a successful deletion status, but resource absence was not independently verified through a subsequent GET in this experiment.

### Correct Configuration Failure Design

A true TestNG configuration failure can be demonstrated independently of external API operations:

```java
public class ConfigurationFailureDemo {

    @Test
    public void successfulTest() {
        Assert.assertTrue(true);
    }

    @AfterMethod(alwaysRun = true)
    public void simulateCleanupFailure() {
        Assert.fail("Simulated teardown failure");
    }
}
```

Expected reporting distinguishes the successful test method from the failing configuration method.

This is the proposed corrected experiment; its final execution output was not included in the recorded evidence.

**Key takeaway:** The operation being performed does not determine its TestNG failure classification. Its position within the test execution lifecycle matters.

---

## 19. Experiment M — REST Assured vs TestNG Logging

### Objective

Determine whether REST Assured's conditional logging reacts to assertions executed by external testing frameworks.

### Experiment A — REST Assured Assertion

```java
Response response = bookingClient.getAllBookings();

response.then()
        .statusCode(400);
```

### Experiment B — TestNG Assertion

```java
Response response = bookingClient.getAllBookings();

Assert.assertEquals(response.statusCode(),400);
```

Both experiments received HTTP 200 and failed their intentionally incorrect expectations.

### Observed Differences

| Diagnostic Information | REST Assured | TestNG |
|---|---|---|
| Assertion failure | Yes | Yes |
| Expected and actual values | Yes | Yes |
| Automatic request logging | Yes | No |
| Automatic response logging | Yes | No |
| Stack trace | Yes | Yes |

The results demonstrate that REST Assured's conditional logging responds to validations managed by REST Assured itself.

An external TestNG assertion does not automatically notify REST Assured that a validation has failed.

Additional diagnostic mechanisms may be required in frameworks that rely heavily on external assertions.

**Key takeaway:** Assertion frameworks and diagnostic mechanisms have different responsibilities and should not be assumed to integrate automatically.

---

## 20. Failure Classification Strategy

The laboratory established the following diagnostic categories.

| Failure Category | Example | Initial Investigation |
|---|---|---|
| HTTP validation | Unexpected status code | Request, response, API contract |
| Contract validation | Incorrect JSON type | Schema definition and raw response |
| Business validation | Unexpected property value | Test data and functional requirements |
| Transport failure | Connection refused | Connectivity, environment, client configuration |
| Configuration failure | Failed setup or teardown | Test lifecycle and resource state |

### Diagnostic Workflow

```text
Test failure
    │
    ▼
Determine whether an HTTP response exists
    │
    ├── No
    │    └── Investigate transport or client configuration
    │
    └── Yes
         │
         ▼
    Inspect status, headers, and body
         │
         ▼
    Compare against justified expectations
         │
         ▼
    Identify failure category
         │
         ▼
    Investigate root cause
         │
         ▼
    Report reproducible evidence
```

Identifying a failure category is not equivalent to identifying its root cause.

For example, a contract validation failure could originate from an application regression, an incorrect schema, or a test targeting the wrong endpoint.

---

## 21. Execution Evidence

### Contract Validation Tests

The initial integration of the three response contracts produced:

```text
[CLEANUP] Booking 3769 deleted

===============================================
Default Suite
Total tests run: 3, Passes: 3, Failures: 0, Skips: 0
===============================================
```

The subsequent schema violation experiments were corrected and reported as successful.

### Data-Driven Negative Tests

```text
===============================================
Default Suite
Total tests run: 7, Passes: 7, Failures: 0, Skips: 0
===============================================
```

Six identified resources were successfully cleaned up.

### Diagnostic Experiments

```text
===============================================
Default Suite
Total tests run: 7, Passes: 1, Failures: 6, Skips: 0
===============================================
```

The six failures were deliberately introduced to investigate diagnostic behavior.

The passing experiment verified an expected transport exception.

The diagnostic execution also reported an exit code of zero despite the recorded test failures. Therefore, the process exit code alone was not considered sufficient evidence of successful test execution.

### Execution Summary

| Experiment | Invocations | Passed | Failed |
|---|---:|---:|---:|
| Initial response contract validation | 3 | 3 | 0 |
| Data-driven exploratory testing | 7 | 7 | 0 |
| Intentional failure diagnostics | 7 | 1 | 6 |

These results represent separate recorded executions, not a consolidated final suite execution or a code coverage measurement.

---

### Important Note About Diagnostic Tests

Diagnostic experiments intentionally introduce failures.

They should be executed separately from normal regression testing or isolated using dedicated TestNG groups.

A recommended approach is:

```java
@Test(groups = "diagnostics")
```

The diagnostics group can then be excluded from regular suite execution through the project's TestNG or Maven configuration.

This prevents intentional experiments from being mistaken for genuine regression failures.

---

## 23. Limitations and Scope

The laboratory intentionally maintains a focused scope.

The following limitations remain:

- Restful-Booker is a shared public testing environment.
- Some read-only scenarios depend on existing environment data.
- JSON Schema contracts represent laboratory expectations and do not constitute a complete provider specification.
- Business requirements for certain negative scenarios were not independently confirmed.
- Exploratory tests do not establish that observed application behavior is correct.
- Resource cleanup depends on recovering a valid identifier and successfully communicating with the API.
- JSON parsing failures may prevent resource registration.
- Execution remains sequential.
- Complete credential redaction is outside the current implementation.
- Some diagnostic experiments intentionally fail.
- The final consolidated regression execution was not included in the recorded results.

The laboratory focuses on response schema validation rather than a complete consumer-driven contract testing implementation.

Tools such as Specmatic and Pact, service virtualization, performance testing, advanced reporting, and parallel execution remain outside its scope.

---

## 24. Lessons Learned

### Contract Validation

- Structural validity does not guarantee business correctness.
- Schema validation and scenario-specific assertions complement one another.
- Optional properties and nullable properties represent different conditions.
- Shared schemas improve maintainability but introduce dependencies.
- Strict validation can reject otherwise compatible API extensions.
- Positive and negative controls are necessary to validate the validation mechanism itself.

### Negative Testing

- Invalid inputs should be evaluated against justified expectations.
- HTTP 500 does not necessarily represent an acceptable rejection.
- Unexpected successful responses require investigation.
- Negative update scenarios should verify resulting resource state.
- Potential defects must be distinguished from confirmed requirement violations.
- Non-reproducible findings should be documented without claiming an established root cause.

### Data Management

- Negative tests may unexpectedly create resources.
- Resource identifiers should be registered before validations can interrupt execution.
- Content-Type parameters must be considered when selecting a response parser.
- Deserialization may transform values and obscure diagnostic evidence.
- Data-driven testing reduces repeated implementation without inherently reducing coverage.

### Diagnostics

- Logging should provide relevant evidence instead of unnecessary output.
- Credentials and sensitive information should not appear in retained logs.
- REST Assured's conditional logging does not automatically respond to external assertions.
- Transport failures differ from HTTP validation failures.
- Test failures and configuration failures are distinct lifecycle outcomes.
- Process exit codes should be interpreted alongside test execution results.

---

### Engineering Evolution

```text
HTTP Fundamentals
        │
        ▼
Reusable API Architecture
        │
        ▼
Authentication and CRUD
        │
        ▼
Resource Lifecycle Management
        │
        ▼
Contract Validation
        │
        ▼
Negative and Data-Driven Testing
        │
        ▼
Failure Diagnosis
```

Each laboratory builds upon the implementation decisions and engineering lessons established in the previous exercises.

The initiative progresses from executing individual HTTP requests toward designing maintainable, failure-aware API automation.

---

## References

- [REST Assured — Official Usage Guide](https://github.com/rest-assured/rest-assured/wiki/Usage)
- [REST Assured — Official Documentation](https://rest-assured.io/)
- [Restful-Booker — API Documentation](https://restful-booker.herokuapp.com/apidoc/index.html)
- [Restful-Booker — Source Code](https://github.com/mwinteringham/restful-booker)
- [JSON Schema — Understanding JSON Schema](https://json-schema.org/understanding-json-schema/)
- [JSON Schema — Draft 4 Validation Specification](https://json-schema.org/draft-04/draft-fge-json-schema-validation-00)
- [Hamcrest — Official Documentation](https://hamcrest.org/JavaHamcrest/)
- [TestNG — Official Documentation](https://testng.org/)
- [Jackson Databind](https://github.com/FasterXML/jackson-databind)
- [RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [Java ServerSocket Documentation](https://docs.oracle.com/en/java/javase/23/docs/api/java.base/java/net/ServerSocket.html)
- [Java LocalDate Documentation](https://docs.oracle.com/en/java/javase/23/docs/api/java.base/java/time/LocalDate.html)

---

## Final Conclusion

This laboratory demonstrated that effective API automation requires more than successful HTTP communication and passing assertions.

Reliable automation must validate structural expectations, investigate unexpected application behavior, preserve diagnostic evidence, manage test resources, and distinguish application defects from failures introduced by the testing infrastructure.

The most valuable findings emerged from practical experimentation: incorrect negative controls, incompatible input types, unexpected null values, deserialization risks, excessive logging, sensitive information exposure, and incorrect failure classification.

These experiences reinforced the importance of validating both the application and the automation mechanisms responsible for evaluating it.

**The purpose of test automation is not simply to produce passing or failing results, but to provide reliable and actionable evidence about software quality.**