package com.civicsolve;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class CivicSolveApplication {
    public static void main(String[] args) {
        SpringApplication.run(CivicSolveApplication.class, args);
    }
}
