package tests;

import clients.AuthClient;
import clients.BookingClient;
import config.ApiSpecifications;
import io.restassured.response.Response;
import io.restassured.specification.RequestSpecification;
import models.AuthPayload;
import models.BookingCreatedResponse;
import models.BookingDates;
import models.BookingRequest;
import org.testng.Assert;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;


import java.util.List;
import java.util.Map;

import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;

public class BookingContractTests {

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

    @Test(description = "Get all bookings and verify Response Contract")
    public void getAllBookingsAndResponseContract(){
        Response response = bookingClient.getAllBookings();
        response.then()
                .spec(apiSpecifications.successfulJsonResponse())
                .body(matchesJsonSchemaInClasspath(
                        "schemas/booking-list-schema.json"
                ));

    }

    @Test(description = "Verify specific booking response contract")
    public void getSpecificBookingAndResponseContract() {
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
        specificBookingResponse.then()
                .spec(apiSpecifications.successfulJsonResponse())
                .body(matchesJsonSchemaInClasspath(
                        "schemas/booking-schema.json"
                ));
    }

    @Test(description = "Verify created booking response contract")
    public void createBookingAndResponseContract() {
        BookingDates bookingDates = new BookingDates("2026-12-10", "2026-12-15");
        BookingRequest bookingRequest = new BookingRequest("Alex",
                "Smith", 250, true, bookingDates, "Breakfast");

        authenticateUser();
        Response response = bookingClient.createBooking(bookingRequest);

        Object id = response.jsonPath().get("bookingid");

        if (id instanceof Integer generatedId && generatedId > 0) {
            this.bookingId = generatedId;
        }

        response.then()
                .spec(apiSpecifications.successfulJsonResponse())
                .body(matchesJsonSchemaInClasspath(
                        "schemas/booking-created-schema.json"
                ));

        BookingCreatedResponse createdBooking = response.as(BookingCreatedResponse.class);
        bookingId = createdBooking.getBookingid();
        BookingRequest actualBooking = createdBooking.getBooking();
        Assert.assertEquals(actualBooking.getFirstname(), bookingRequest.getFirstname());
        Assert.assertEquals(actualBooking.getLastname(), bookingRequest.getLastname());
        Assert.assertEquals(actualBooking.getTotalprice(), bookingRequest.getTotalprice());
        Assert.assertEquals(actualBooking.isDepositpaid(), bookingRequest.isDepositpaid());
        Assert.assertEquals(actualBooking.getBookingdates().getCheckin(), bookingRequest.getBookingdates().getCheckin());
        Assert.assertEquals(actualBooking.getBookingdates().getCheckout(), bookingRequest.getBookingdates().getCheckout());
        Assert.assertEquals(actualBooking.getAdditionalneeds(), bookingRequest.getAdditionalneeds());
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
