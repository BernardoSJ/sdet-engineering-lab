package tests.experiments;

import clients.AuthClient;
import clients.BookingClient;
import config.ApiSpecifications;
import io.restassured.RestAssured;
import io.restassured.config.HttpClientConfig;
import io.restassured.config.RestAssuredConfig;
import io.restassured.response.Response;
import io.restassured.specification.RequestSpecification;
import models.AuthPayload;
import models.BookingDates;
import models.BookingRequest;
import org.testng.Assert;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

import java.io.IOException;
import java.net.ConnectException;
import java.net.ServerSocket;
import java.util.List;
import java.util.Map;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.testng.Assert.assertThrows;

public class DiagnosticsTests {

    AuthClient authClient;
    BookingClient bookingClient;
    ApiSpecifications apiSpecifications;


    private String token;

    private void authenticateUser() {
        AuthPayload authPayload = new AuthPayload("admin", "password123");

        token = authClient.authenticate(authPayload)
                .then()
                .spec(apiSpecifications.successfulJsonResponse())
                .extract()
                .jsonPath()
                .getString("token");

        Assert.assertNotNull(token, "Authentication token is missing");
        Assert.assertFalse(token.isBlank(), "Authentication token is blank");
    }

    private int getUnusedPort() throws IOException {
        try (ServerSocket socket = new ServerSocket(0)) {
            socket.setReuseAddress(true);
            return socket.getLocalPort();
        }
    }

    @BeforeMethod
    public void setUpRequestAndResponse(){
        apiSpecifications = new ApiSpecifications();
        RequestSpecification requestSpecification = apiSpecifications.setUpRequest();
        bookingClient = new BookingClient(requestSpecification);
        authClient = new AuthClient(requestSpecification);
    }

    @Test(description = "DIAG-01 - Invalid Status Code")
    public void getAllBookingsInvalidStatusCode(){
        Response response = bookingClient.getAllBookings();
        response.then()
                .statusCode(400)
                .body(matchesJsonSchemaInClasspath(
                        "schemas/booking-list-schema.json"
                ));

    }

    @Test(description = "DIAG-02 - Invalid JSON Response")
    public void getAllBookingsInvalidJSONResponse(){
        Response response = bookingClient.getAllBookings();
        response.then()
                .body(matchesJsonSchemaInClasspath(
                        "schemas/booking-schema.json"
                ));

    }

    @Test(description = "DIAG-03 - Expected Value Incorrect TestNG")
    public void expectedValueIncorrect(){
        Response response = bookingClient.getAllBookings()
                .then()
                .spec(apiSpecifications.successfulJsonResponse())
                .extract().response();

        List<Map<String, Object>> bookings = response.jsonPath().getList("$");
        Assert.assertNotNull(bookings, "Missing bookings list");
        Assert.assertFalse(bookings.isEmpty(), "Expected at least one booking");

        Object id = bookings.get(0).get("bookingid");
        Assert.assertTrue(id instanceof Number, "Invalid booking ID");
        int bookingId = ((Number) id).intValue();

        Response specificBookingResponse = bookingClient.getBookingById(bookingId);
        String extractedName = specificBookingResponse.then().statusCode(200).extract().path("firstname");
        Assert.assertEquals(extractedName, "Bernardo");
    }

    @Test(description = "DIAG-04 - Local Service Not Available")
    public void localServiceNotAvailable() throws IOException {
        int unusedPort = getUnusedPort();
        RestAssuredConfig config = RestAssured.config()
                .httpClient(HttpClientConfig.httpClientConfig()
                        .setParam("http.connection.timeout", 100)
                        .setParam("http.socket.timeout", 100)
                        .setParam("http.connection-manager.timeout", 100L));

        assertThrows(ConnectException.class, () -> {
            given()
                    .config(config)
                    .baseUri("http://127.0.0.1")
                    .port(unusedPort)
                    .when()
                    .get("/api/test");
        });
    }

    @Test(description = "DIAG-05 - Tear down Incorrect Assertion")
    public void teardownIncorrectAssertion() throws IOException {
        BookingDates bookingDates = new BookingDates("2026-12-10", "2026-12-15");
        BookingRequest bookingRequest = new BookingRequest("Alex",
                "Smith", 250, true, bookingDates, "Breakfast");

        authenticateUser();
        Response response = bookingClient.createBooking(bookingRequest);

        Object id = response.jsonPath().get("bookingid");

        int bookingId = 0;

        if (id instanceof Integer generatedId && generatedId > 0) {
            bookingId = generatedId;
        }

        Response deleteResponse = bookingClient.deleteBooking(bookingId, token);
        deleteResponse.then()
                .statusCode(400);
    }

    @Test(description = "Wrong status code without TestNG")
    public void getAllBookingsNoTestNG(){
        Response response = bookingClient.getAllBookings();
        response.then()
                .statusCode(400)
                .body(matchesJsonSchemaInClasspath(
                        "schemas/booking-list-schema.json"
                ));

    }

    @Test(description = "Wrong status code with TestNG")
    public void getAllBookingsTestNG(){
        Response response = bookingClient.getAllBookings();
        Assert.assertEquals(response.statusCode(), 400);

    }

}
