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
import org.testng.annotations.DataProvider;
import org.testng.annotations.Test;

public class BookingNegativeTests {

    AuthClient authClient;
    BookingClient bookingClient;
    ApiSpecifications apiSpecifications;

    private int bookingId;
    private String token;

    @DataProvider(name = "bookingPayloads", parallel = false)
    public Object[][] bookingPayloads() {
        String missingFirstnamePayload = """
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

        String negativePricePayload = """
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

        String emptyFirstnamePayload = """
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

        String invalidPriceTypePayload = """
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

        String zeroPricePayload = """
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

        String positivePricePayload = """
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

        String invalidDateRangePayload = """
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

        return new Object[][] {
                {"NEG-01 - Missing firstname", missingFirstnamePayload},
                {"NEG-02 - Negative price", negativePricePayload},
                {"NEG-03 - Empty firstname", emptyFirstnamePayload},
                {"NEG-04 - Invalid price type", invalidPriceTypePayload},
                {"NEG-05 - Zero price", zeroPricePayload},
                {"NEG-06 - Positive price", positivePricePayload},
                {"NEG-07 - Invalid date range", invalidDateRangePayload}
        };
    }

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

    @Test(dataProvider = "bookingPayloads")
    public void exploreBookingInput(String scenario, String payload) {

        authenticateUser();
        Response response = bookingClient.createBooking(payload);
        registerCreatedBooking(response);
        System.out.println("[SCENARIO] " + scenario);
        System.out.println("[RESPONSE] Status code: " + response.statusCode());
        System.out.println("[RESPONSE] Content-Type: " + response.getContentType());
        System.out.println("[RESPONSE] Body: " + response.body().asString());
        System.out.println("[RESPONSE] Is there a bookingId: " + (bookingId>0));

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
