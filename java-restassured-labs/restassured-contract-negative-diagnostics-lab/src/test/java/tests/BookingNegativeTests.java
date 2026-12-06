package tests;

import clients.AuthClient;
import clients.BookingClient;
import config.ApiSpecifications;
import java.util.Map;
import io.restassured.response.Response;
import io.restassured.specification.RequestSpecification;
import models.AuthPayload;

import models.BookingDates;
import models.BookingRequest;
import org.testng.Assert;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

public class BookingNegativeTests {

    AuthClient authClient;
    BookingClient bookingClient;
    ApiSpecifications apiSpecifications;

    private int bookingId;
    private String token;

    @BeforeMethod
    public void setUpRequestAndResponse(){
        bookingId = 0;
        token = "";
        apiSpecifications = new ApiSpecifications();
        RequestSpecification requestSpecification = apiSpecifications.setUpRequest();
        bookingClient = new BookingClient(requestSpecification);
        authClient = new AuthClient(requestSpecification);
    }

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

    private void registerCreatedBooking(Response response) {
        String contentType = response.contentType();

        if (contentType == null || !contentType.split(";", 2)[0].trim().equalsIgnoreCase("application/json")) {
            System.out.println("[RESOURCE] Response is not JSON. Booking ID unknown.");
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

    @Test(description = "Create booking without firstname")
    public void createBookingWithMissingFirstname() {
        String body = """
                {
                    "lastname":"Smith",
                    "totalprice":250,
                    "depositpaid":true,
                    "bookingdates":
                        {
                            "checkin":"2026-12-10",
                            "checkout":"2026-12-15"
                        },
                    "additionalneeds":"Breakfast"}
                """;
        authenticateUser();
        Response response = bookingClient.createBooking(body);
        registerCreatedBooking(response);
        System.out.println(bookingId);
        System.out.println("Status code: " + response.statusCode());
        System.out.println("Content-Type: " + response.getContentType());
        System.out.println("Body: " + response.body().asString());
        System.out.println("Is there a bookingId: " + (bookingId>0));
    }

    @Test(description = "Create booking with negative price")
    public void createBookingWithNegativePrice() {
        String body = """
                {
                    "firstname":"Alex",
                    "lastname":"Smith",
                    "totalprice":-1,
                    "depositpaid":true,
                    "bookingdates":
                        {
                            "checkin":"2026-12-10",
                            "checkout":"2026-12-15"
                        },
                    "additionalneeds":"Breakfast"}
                """;

        authenticateUser();
        Response response = bookingClient.createBooking(body);
        registerCreatedBooking(response);
        System.out.println("Status code: " + response.statusCode());
        System.out.println("Content-Type: " + response.getContentType());
        System.out.println("Body: " + response.body().asString());
        System.out.println("Is there a bookingId: " + (bookingId>0));
    }

    @Test(description = "Create booking with empty firstname")
    public void createBookingWithEmptyFirstname() {
        String body = """
                {
                    "firstname":"",
                    "lastname":"Smith",
                    "totalprice":250,
                    "depositpaid":true,
                    "bookingdates":
                        {
                            "checkin":"2026-12-10",
                            "checkout":"2026-12-15"
                        },
                    "additionalneeds":"Breakfast"}
                """;

        authenticateUser();
        Response response = bookingClient.createBooking(body);
        registerCreatedBooking(response);
        System.out.println("Status code: " + response.statusCode());
        System.out.println("Content-Type: " + response.getContentType());
        System.out.println("Body: " + response.body().asString());
        System.out.println("Is there a bookingId: " + (bookingId>0));
    }

    @Test(description = "Create booking with invalid price type")
    public void createBookingWithInvalidPriceType() {
        String body = """
                {
                    "firstname":"Alex",
                    "lastname":"Smith",
                    "totalprice":true,
                    "depositpaid":true,
                    "bookingdates":
                        {
                            "checkin":"2026-12-10",
                            "checkout":"2026-12-15"
                        },
                    "additionalneeds":"Breakfast"}
                """;

        authenticateUser();
        Response response = bookingClient.createBooking(body);
        registerCreatedBooking(response);
        System.out.println("Status code: " + response.statusCode());
        System.out.println("Content-Type: " + response.getContentType());
        System.out.println("Body: " + response.body().asString());
        System.out.println("Is there a bookingId: " + (bookingId>0));
    }

    @Test(description = "Create booking with 0 price")
    public void createBookingWithZeroPrice() {
        String body = """
                {
                    "firstname":"Alex",
                    "lastname":"Smith",
                    "totalprice":0,
                    "depositpaid":true,
                    "bookingdates":
                        {
                            "checkin":"2026-12-10",
                            "checkout":"2026-12-15"
                        },
                    "additionalneeds":"Breakfast"}
                """;

        authenticateUser();
        Response response = bookingClient.createBooking(body);
        registerCreatedBooking(response);
        System.out.println("Status code: " + response.statusCode());
        System.out.println("Content-Type: " + response.getContentType());
        System.out.println("Body: " + response.body().asString());
        System.out.println("Is there a bookingId: " + (bookingId>0));
    }

    @Test(description = "Create booking with Positive price")
    public void createBookingWithPositivePrice() {
        String body = """
                {
                    "firstname":"Alex",
                    "lastname":"Smith",
                    "totalprice":1,
                    "depositpaid":true,
                    "bookingdates":
                        {
                            "checkin":"2026-12-10",
                            "checkout":"2026-12-15"
                        },
                    "additionalneeds":"Breakfast"}
                """;

        authenticateUser();
        Response response = bookingClient.createBooking(body);
        registerCreatedBooking(response);
        System.out.println("Status code: " + response.statusCode());
        System.out.println("Content-Type: " + response.getContentType());
        System.out.println("Body: " + response.body().asString());
        System.out.println("Is there a bookingId: " + (bookingId>0));
    }

    @Test(description = "Create booking with invalid date range")
    public void createBookingWithInvalidDateRange() {
        String body = """
                {
                    "firstname":"Alex",
                    "lastname":"Smith",
                    "totalprice":250,
                    "depositpaid":true,
                    "bookingdates":
                        {
                            "checkin":"2026-12-10",
                            "checkout":"2026-12-01"
                        },
                    "additionalneeds":"Breakfast"}
                """;

        authenticateUser();
        Response response = bookingClient.createBooking(body);
        registerCreatedBooking(response);
        System.out.println("Status code: " + response.statusCode());
        System.out.println("Content-Type: " + response.getContentType());
        System.out.println("Body: " + response.body().asString());
        System.out.println("Is there a bookingId: " + (bookingId>0));
    }

    @Test(description = "Verify booking update with invalid price type")
    public void updateBookingWithInvalidPriceType() {
        BookingDates bookingDates = new BookingDates("2026-12-10", "2026-12-15");

        BookingRequest initialBookingRequest = new BookingRequest("Alex",
                        "Smith", 250, true, bookingDates, "Breakfast");

        authenticateUser();
        Response createdBooking = bookingClient.createBooking(initialBookingRequest);
        registerCreatedBooking(createdBooking);
        createdBooking.then().spec(apiSpecifications.successfulJsonResponse());

        Assert.assertTrue(bookingId > 0, "A valid booking is required for this test");

        Response originalResponse = bookingClient.getBookingById(bookingId);
        originalResponse.then().spec(apiSpecifications.successfulJsonResponse());
        Map<String, Object> originalState = originalResponse.jsonPath().getMap("$");

        String invalidPayload = """
        {
            "firstname": "Alex",
            "lastname": "Smith",
            "totalprice": true,
            "depositpaid": true,
            "bookingdates": {
                "checkin": "2026-12-10",
                "checkout": "2026-12-15"
            },
            "additionalneeds": "Breakfast"
        }
        """;
        Response updateResponse = bookingClient.updateBooking(bookingId, invalidPayload, token);

        System.out.println("PUT Status: " + updateResponse.statusCode());
        System.out.println("PUT Body: " + updateResponse.asString());

        Response retrievedBooking = bookingClient.getBookingById(bookingId);

        retrievedBooking.then().spec(apiSpecifications.successfulJsonResponse());
        Map<String, Object> currentState = retrievedBooking.jsonPath().getMap("$");

        System.out.println("Before: " + originalState);
        System.out.println("After: " + currentState);
    }

    @AfterMethod(alwaysRun = true)
    public void cleanUp(){
        if (bookingId <= 0) {
            return;
        }

        Assert.assertNotNull(token, "Cleanup token is missing");
        Assert.assertFalse(token.isBlank(), "Cleanup token is blank");

        Response deleteResponse = bookingClient.deleteBooking(bookingId, token);
        Assert.assertEquals(deleteResponse.statusCode(), 201, "Cleanup failed for booking ID: " + bookingId);

        Response retrievedBooking = bookingClient.getBookingById(bookingId);

        Assert.assertEquals(retrievedBooking.statusCode(), 404, "Booking still accessible after cleanup: " + bookingId
        );
        System.out.println("[CLEANUP] Booking " + bookingId + " deleted");
        bookingId = 0;
    }

}
