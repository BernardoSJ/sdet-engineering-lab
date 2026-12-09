package config;

import io.restassured.builder.RequestSpecBuilder;
import io.restassured.builder.ResponseSpecBuilder;
import io.restassured.config.LogConfig;
import io.restassured.config.RestAssuredConfig;
import io.restassured.filter.log.LogDetail;
import io.restassured.http.ContentType;
import io.restassured.specification.RequestSpecification;
import io.restassured.specification.ResponseSpecification;

public class ApiSpecifications {


    public RequestSpecification setUpRequest() {
        RequestSpecBuilder builder = new RequestSpecBuilder();
        LogConfig logConfig = LogConfig.logConfig()
                .enableLoggingOfRequestAndResponseIfValidationFails()
                .enablePrettyPrinting(true);
        builder.setBaseUri("https://restful-booker.herokuapp.com");
        builder.setAccept("application/json");
        builder.setConfig(RestAssuredConfig.config().logConfig(logConfig));

        return builder.build();
    }

    public ResponseSpecification successfulJsonResponse(){
        ResponseSpecBuilder builder = new ResponseSpecBuilder();
        builder.expectStatusCode(200);
        builder.expectContentType(ContentType.JSON);

        return builder.build();
    }

}
