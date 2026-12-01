package tests;

import clients.AuthClient;
import clients.BookingClient;
import config.ApiSpecifications;
import io.restassured.response.Response;
import io.restassured.specification.RequestSpecification;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;


import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;

public class BookingContractTests {

    AuthClient authClient;
    BookingClient bookingClient;
    ApiSpecifications apiSpecifications;


    @BeforeMethod
    public void setUpRequestAndResponse(){
        apiSpecifications = new ApiSpecifications();
        RequestSpecification requestSpecification = apiSpecifications.setUpRequest();
        bookingClient = new BookingClient(requestSpecification);
        authClient = new AuthClient(requestSpecification);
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

}
