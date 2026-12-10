# SDET Engineering Labs

**Hands-on experiments focused on software test automation, engineering practices, and continuous technical improvement.**

Java · Selenium WebDriver · REST Assured · TestNG · JSON Schema · Maven

## About This Repository

This repository documents my ongoing learning journey as a Software Development Engineer in Test (SDET), with a focus on strengthening my technical skills through practical experimentation.

The main objective is not simply to build automated tests or explore different tools, but to gain a deeper understanding of the engineering principles behind reliable, maintainable, and scalable test automation.

Instead of building one large framework from the beginning, I decided to work on smaller, focused laboratories. Each lab addresses a specific technical challenge, allowing me to investigate its behavior, reproduce issues, evaluate solutions, and document the lessons learned.

**My approach follows five steps:**

1. **Reproduce:** Create or identify a specific technical problem.
2. **Investigate:** Observe the behavior, collect evidence, and analyze possible causes.
3. **Understand:** Identify the underlying causes and the engineering concepts involved.
4. **Improve:** Implement a solution and evaluate its trade-offs.
5. **Document:** Record the results, decisions, limitations, and lessons learned.

The goal is to develop a stronger engineering mindset rather than relying only on tool-specific knowledge.

---

## Learning Roadmap

| Phase | Focus Area | Completed Labs | Status |
|---|---|---:|---|
| 01 | Java & Selenium WebDriver | 4 | Completed |
| 02 | Java & REST Assured | 4 | Completed |
| 03 | Playwright & TypeScript | — | Planned |
| 04 | AI-Assisted Testing & Engineering | — | Planned |

**Total completed laboratories: 8**

Each phase builds upon engineering concepts explored in previous laboratories, progressing toward more comprehensive test automation solutions.

---

## Completed Labs — Java & Selenium

The first phase focuses on Java and Selenium WebDriver, exploring four important areas of test automation engineering.

| Lab | Focus Area | Key Topics | Status |
|---|---|---|---|
| **01 — Parallel Execution** | Concurrency and test isolation | TestNG, ThreadLocal, ThreadGuard, shared state, WebDriver lifecycle | Completed |
| **02 — Synchronization** | Reliable interaction with dynamic UI | Implicit Wait, Explicit Wait, FluentWait, ExpectedConditions, polling | Completed |
| **03 — Framework Design** | Object-oriented design | Page Object Model, Page Components, encapsulation, composition, inheritance, Streams, Optional | Completed |
| **04 — Debugging & Dynamic DOM** | Root cause analysis | StaleElementReferenceException, NoSuchElementException, TimeoutException, element references, DOM changes | Completed |

### Lab Details

#### Lab 01 — Parallel Execution & Thread Safety

Investigates the problems caused by sharing WebDriver instances across parallel test executions.

The lab reproduces concurrency-related failures and explores thread isolation using `ThreadLocal`, along with `ThreadGuard` for detecting cross-thread WebDriver access.

**Key learning:** Thread safety requires understanding shared mutable state and managing the lifecycle of resources independently.

[Explore Lab 01](./java-selenium-labs/selenium-parallel-lab/)

#### Lab 02 — Waits & Synchronization

Explores synchronization challenges in dynamic web applications.

The lab compares fixed delays, implicit waits, explicit waits, and FluentWait, emphasizing the importance of waiting for application conditions instead of relying on arbitrary delays.

**Key learning:** Reliable synchronization depends on understanding application behavior rather than simply increasing waiting times.

[Explore Lab 02](./java-selenium-labs/selenium-waits-lab/)

#### Lab 03 — Page Objects, Components & OOP

Focuses on improving test automation design through object-oriented principles.

The lab explores component-based modeling, separation of responsibilities, encapsulation, composition (`HAS-A`), inheritance (`IS-A`), and Java Collections and Streams.

**Key learning:** Abstractions should reflect actual responsibilities and solve identifiable maintainability problems.

[Explore Lab 03](./java-selenium-labs/selenium-design-lab/)

#### Lab 04 — Debugging & Dynamic DOM

Investigates how Selenium handles references to elements that are removed or replaced in the DOM.

The lab deliberately reproduces different WebDriver exceptions, analyzes their causes, and explores how to manage element references and synchronization more reliably.

**Key learning:** Effective debugging requires understanding why an operation fails before attempting to resolve it.

[Explore Lab 04](./java-selenium-labs/selenium-debugging-lab/)

---

## Completed Labs — Java & REST Assured

The second phase focuses on API testing and automation engineering using Java and REST Assured.

Rather than limiting the exercises to HTTP requests and status code assertions, these laboratories explore reusable architecture, data management, response contracts, negative testing, and failure diagnostics.

| Lab | Focus Area | Key Topics | Status |
|---|---|---|---|
| **01 — HTTP Behavior & Response Validation** | API testing fundamentals | HTTP methods, status codes, headers, JSONPath, response assertions | Completed |
| **02 — API Test Architecture & Serialization** | Maintainable API automation | RequestSpecification, ResponseSpecification, API clients, POJOs, Jackson, serialization and deserialization | Completed |
| **03 — Authentication, CRUD & Test Isolation** | Resource lifecycle management | Authentication tokens, CRUD operations, test data ownership, setup, teardown, exception handling | Completed |
| **04 — Contract Testing, Negative Testing & Diagnostics** | Validation reliability and failure analysis | JSON Schema, Hamcrest, negative testing, boundary values, DataProvider, conditional logging | Completed |

### Lab Details

#### Lab 01 — HTTP Behavior & Response Validation

Explores the fundamentals of HTTP communication and response validation using REST Assured.

The lab focuses on interpreting HTTP status codes, inspecting response bodies and headers, extracting information with JSONPath, and validating API responses through meaningful assertions.

It establishes the foundation for distinguishing successful HTTP communication from correct application behavior.

**Key learning:** A successful HTTP status code does not necessarily guarantee a functionally correct response.

[Explore Lab 01](./java-restassured-labs/restassured-http-lab/)

#### Lab 02 — API Test Architecture & Serialization

Focuses on transforming individual API requests into a more maintainable automation architecture.

The lab introduces reusable request and response specifications, dedicated API clients, Java models, serialization, and deserialization.

It also explores how separating HTTP communication from test assertions improves flexibility and maintainability.

**Key learning:** API clients should handle communication, while tests remain responsible for defining and validating scenario-specific expectations.

[Explore Lab 02](./java-restassured-labs/restassured-architecture-lab/)

#### Lab 03 — Authentication, CRUD Lifecycle & Test Isolation

Investigates authenticated API operations and the lifecycle of resources created during automated test execution.

The lab covers authentication, resource creation, retrieval, full and partial updates, deletion, unauthorized operations, and automated cleanup.

Additional experiments explore variable shadowing, exception masking, suppressed exceptions, and the consequences of incorrectly managing shared test state.

**Key learning:** Test isolation requires controlling resource ownership, managing test data, and ensuring that cleanup remains effective even when assertions fail.

[Explore Lab 03](./java-restassured-labs/restassured-auth-crud-isolation-lab/)

#### Lab 04 — Contract Testing, Negative Testing & Diagnostics

Explores how to strengthen API automation through structural contract validation, negative testing, data-driven execution, and failure analysis.

The lab introduces reusable JSON Schema definitions, nested object validation, schema references (`$ref`), and experiments comparing strict and flexible contracts.

Negative testing investigates unexpected application behavior, including incompatible input types, hypothetical boundary values, and modifications to existing resources.

The lab also explores deserialization risks, automated resource registration, conditional logging, sensitive data exposure, and the classification of different automation failures.

**Key learning:** Reliable API automation must validate both application behavior and the mechanisms responsible for evaluating it, while preserving meaningful diagnostic evidence.

[Explore Lab 04](./java-restassured-labs/restassured-contract-negative-diagnostics-lab/)

---

## Selected Engineering Findings

Several experiments produced findings that illustrate why test automation requires more than implementing successful execution flows.

### Shared State and Parallel Execution

Sharing WebDriver instances or mutable resource identifiers across concurrent executions can introduce race conditions and cause tests to interfere with one another.

Thread isolation and test data isolation must be addressed independently.

### Dynamic DOM and Element References

An element that was previously located may become invalid when the application replaces or removes it from the DOM.

Understanding the lifecycle of element references helps determine whether a synchronization strategy or a new element lookup is required.

### Exception Masking During Cleanup

A failure during resource cleanup can obscure the original failure if exceptions are not handled appropriately.

The experiments explored how Java exception handling and TestNG lifecycle methods affect failure reporting.

### API Validation and Unexpected Data Conversion

During negative API testing, submitting a boolean value as a booking price returned HTTP 200 and a null price.

A subsequent PUT experiment demonstrated that the modified value was also observable through a later GET request.

These findings highlighted the importance of validating response structures, investigating resulting resource state, and distinguishing observed behavior from confirmed business requirements.

### Deserialization and Diagnostic Evidence

Mapping a JSON null value to a Java primitive can transform the original value or trigger a deserialization failure, depending on the mapper configuration.

Inspecting raw JSON or using map-based extraction can help preserve information required for accurate failure analysis.

### Conditional Logging and Failure Classification

REST Assured's conditional logging was compared with external TestNG assertions.

The experiments demonstrated that REST Assured validation failures can automatically produce HTTP diagnostic information, while external assertions do not automatically trigger the same mechanism.

The investigation also identified the risks of excessive logging and exposing authentication data.

---

## Technologies Used

| Category | Technologies & Concepts |
|---|---|
| **Programming Language** | Java |
| **Browser Automation** | Selenium WebDriver |
| **API Automation** | REST Assured |
| **Testing Framework** | TestNG |
| **Assertion Libraries** | Hamcrest, TestNG Assertions |
| **JSON Processing** | Jackson, JSONPath |
| **Contract Validation** | JSON Schema Draft 4 |
| **Build & Dependency Management** | Maven |
| **Object-Oriented Design** | Encapsulation, composition, inheritance, separation of responsibilities |
| **Concurrency** | ThreadLocal, ThreadGuard, shared mutable state |
| **Test Data Management** | Resource ownership, lifecycle management, automated cleanup |
| **Testing Techniques** | Positive testing, negative testing, boundary value analysis, data-driven testing |
| **Failure Analysis** | Exception handling, synchronization, conditional logging, debugging |

Each laboratory includes its own documentation explaining the implementation, experiments, technical decisions, limitations, and findings.

---

## Repository Organization

The repository is organized by technical learning area.

```text
sdet-engineering-lab/
│
├── java-selenium-labs/
│   ├── selenium-parallel-lab/
│   ├── selenium-waits-lab/
│   ├── selenium-design-lab/
│   └── selenium-debugging-lab/
│
├── java-restassured-labs/
│   ├── restassured-http-lab/
│   ├── restassured-architecture-lab/
│   ├── restassured-auth-crud-isolation-lab/
│   └── restassured-contract-negative-diagnostics-lab/
│
└── README.md
```

Each laboratory is designed as a focused project addressing specific engineering challenges.

Refer to the individual laboratory documentation for implementation details, dependencies, execution instructions, and experimental results.

Some laboratories contain intentionally failing experiments designed to investigate error handling, diagnostic behavior, and automation limitations.

These experiments should not be interpreted as ordinary regression tests.

---

## Key Engineering Takeaways

Throughout the Selenium and REST Assured laboratories, I focused on several principles that extend beyond individual automation tools.

### Test Reliability & Isolation

- **Test isolation matters:** Shared mutable state can introduce unpredictable failures during parallel execution.
- **Synchronization must be intentional:** Waiting for application state is more reliable than using arbitrary delays.
- **Test data requires ownership:** Tests should manage the resources they create without interfering with unrelated executions.
- **Cleanup is part of test reliability:** Resource management must account for successful operations, unexpected behavior, and failed assertions.

### Architecture & Maintainability

- **Good design reflects responsibilities:** Page Objects, Components, and API clients should expose meaningful behavior while hiding unnecessary implementation details.
- **Abstractions should solve real problems:** More classes, patterns, or utilities do not automatically result in better architecture.
- **Reusability should preserve coverage:** Parameterization can reduce duplicated implementation without eliminating meaningful test scenarios.
- **Technical decisions involve trade-offs:** Different approaches may be valid depending on application behavior and maintenance requirements.

### Validation & Testing Strategy

- **Successful communication does not guarantee functional correctness:** An HTTP 200 response may still contain incorrect or incompatible information.
- **Different validation layers complement one another:** HTTP, structural, and business validations serve different purposes.
- **The validation mechanism must also be tested:** Positive and negative controls help demonstrate that assertions detect the intended violations.
- **Observed behavior is not necessarily required behavior:** Exploratory findings should not automatically become functional expectations.
- **Compatibility requirements determine contract strictness:** A stricter schema is not always a better schema.

### Debugging & Failure Diagnostics

- **Debugging requires evidence:** Understanding the exact failure and its underlying cause is more valuable than applying generic fixes.
- **Failure classification is not root cause analysis:** HTTP, structural, business, transport, and configuration failures require different investigations.
- **Data transformation can affect evidence:** Serialization and deserialization may change the representation of information used during testing.
- **Logging should be intentional:** Diagnostic information must be relevant, appropriately scoped, and handled with consideration for sensitive data.

These experiments reinforced the importance of understanding not only *how* an implementation works, but also *why* a particular approach is appropriate.

---

## What's Next?

The Java + Selenium and Java + REST Assured phases are complete, but this repository remains part of a broader learning initiative.

My next areas of focus are:

### 1. Playwright & TypeScript — Advanced Automation Practices

The next phase will focus on strengthening automation engineering with Playwright and TypeScript.

Potential topics include:

- Maintainable test automation architecture.
- Fixtures and test isolation.
- Browser contexts and authentication state management.
- Reliable locators and synchronization.
- Dynamic test data management.
- API and UI integration.
- Parallel execution and resource isolation.
- Debugging, tracing, and failure analysis.

The intention is to apply the engineering principles established in the Selenium and REST Assured laboratories while exploring the capabilities and architectural differences of Playwright.

### 2. AI-Assisted Testing & Engineering

I also plan to continue exploring how AI-assisted tools can support software testing activities.

Potential areas include:

- AI-assisted test development.
- Test scenario generation and analysis.
- Automation troubleshooting.
- AI-assisted code review and refactoring.
- Evaluation of AI-generated automation.
- Integration of AI-assisted tools into testing workflows.

The focus will be on evaluating practical applications, understanding limitations, and keeping engineering judgment central to the process.

### 3. Integrated Automation Engineering

As the individual learning areas mature, a longer-term objective is to combine the acquired knowledge into more comprehensive automation projects.

These projects may explore how UI automation, API validation, test data management, execution strategies, and failure diagnostics can work together within maintainable testing solutions.

*These are planned learning areas, not completed implementations. Their scope will evolve as I progress.*

---

## Feedback & Collaboration

I am sharing these laboratories as part of my continuous professional development.

The implementations reflect my current understanding and the technical decisions made during each experiment. They are not intended to be universal solutions or production-ready frameworks.

I'm open to constructive feedback, alternative approaches, code reviews, and suggestions for improvement.

If you notice something that could be designed differently, implemented more effectively, or investigated further, feel free to share your perspective.

**The purpose of this repository is not to demonstrate that I know everything, but to document how I approach problems, learn from them, and continuously improve as an engineer.**

---

## References

### Java & UI Automation

- [Java Documentation](https://docs.oracle.com/en/java/)
- [Selenium Documentation](https://www.selenium.dev/documentation/)

### API Automation & Contract Validation

- [REST Assured Documentation](https://rest-assured.io/)
- [REST Assured Usage Guide](https://github.com/rest-assured/rest-assured/wiki/Usage)
- [Restful-Booker API Documentation](https://restful-booker.herokuapp.com/apidoc/index.html)
- [Understanding JSON Schema](https://json-schema.org/understanding-json-schema/)
- [Jackson Databind](https://github.com/FasterXML/jackson-databind)
- [RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)

### Testing & Build Tools

- [TestNG Documentation](https://testng.org/)
- [Hamcrest Documentation](https://hamcrest.org/JavaHamcrest/)
- [Maven Documentation](https://maven.apache.org/)

---

**Continuous learning through experimentation, critical thinking, and engineering practice.**