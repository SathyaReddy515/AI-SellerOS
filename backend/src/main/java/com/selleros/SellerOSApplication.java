package com.selleros;

import com.selleros.config.DatabaseUrlInitializer;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class SellerOSApplication {
    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(SellerOSApplication.class);
        app.addInitializers(new DatabaseUrlInitializer());
        app.run(args);
    }
}
