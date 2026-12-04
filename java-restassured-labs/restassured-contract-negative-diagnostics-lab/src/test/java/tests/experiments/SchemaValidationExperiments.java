package tests.experiments;


import org.testng.annotations.Test;

import static org.hamcrest.MatcherAssert.assertThat;
import static org.hamcrest.Matchers.not;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;

public class SchemaValidationExperiments {

    @Test(description = "Get all bookings and verify Missing required property")
    public void getAllBookingsWithMissingRequiredProperty(){
        String invalidJson = """
        [
            {}
        ]
        """;

        assertThat(invalidJson, not(matchesJsonSchemaInClasspath(
                        "schemas/booking-list-schema.json"
                ))
        );
    }

    @Test(description = "Get all bookings and verify invalid type")
    public void getAllBookingsVerifyInvalidType(){
        String invalidJson = """
        [
            {
                "bookingid": "101"
            }
        ]
        """;

        assertThat(invalidJson, not(matchesJsonSchemaInClasspath(
                        "schemas/booking-list-schema.json"
                ))
        );
    }

    @Test(description = "Get specific booking and invalid nested object")
    public void getSpecificBookingAndInvalidObject(){
        String invalidJson = """
                {
                    "firstname": "Sally",
                    "lastname": "Ericsson",
                    "totalprice": 277,
                    "depositpaid": false,
                    "bookingdates": {
                        "checkin": "2017-05-15"
                    }
                }
        """;

        assertThat(invalidJson, not(matchesJsonSchemaInClasspath(
                        "schemas/booking-schema.json"
                ))
        );
    }

    @Test(description = "Get all bookings and verify Unexpected property")
    public void getAllBookingsUnexpectedProperty(){
        String invalidJson = """
        [
            {
                "bookingid": 100,
                "status": "confirmed"
            }
        ]
        """;

        assertThat(invalidJson, not(matchesJsonSchemaInClasspath(
                        "schemas/booking-list-schema.json"
                ))
        );
    }

    @Test(description = "Created booking and invalid reference object")
    public void createdBookingInvalidReferenceObject(){
        String invalidJson = """
                {
                    "bookingid": 4935,
                    "booking": {
                        "firstname": "Jim",
                        "lastname": "Brown",
                        "totalprice": "111",
                        "depositpaid": true,
                        "bookingdates": {
                            "checkin": "2018-01-01",
                            "checkout": "2019-01-01"
                        },
                        "additionalneeds": "Breakfast"
                    }
                }
        """;

        assertThat(invalidJson, not(matchesJsonSchemaInClasspath(
                        "schemas/booking-created-schema.json"
                ))
        );
    }

    @Test(description = "Get all bookings and verify additional properties")
    public void getAllBookingsWithAdditionalProperties(){
        String invalidJson = """
                [
                  {
                    "bookingid": 101,
                    "status": "confirmed"
                  }
                ]
        """;

        assertThat(invalidJson, (matchesJsonSchemaInClasspath(
                        "schemas/booking-list-schema-additional-properties.json"
                ))
        );
    }

}
