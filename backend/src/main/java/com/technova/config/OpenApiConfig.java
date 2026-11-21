package com.technova.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI technovaOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("TECHNOVA Gadget E-Commerce REST API")
                        .description("High-performance REST API for the TECHNOVA Gadget Retail Platform. Provides endpoints for customer storefront, admin console, Razorpay payments, inventory control, and multi-channel fulfillment.")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("TECHNOVA Engineering")
                                .email("dev@technova.com")
                                .url("https://technova.com"))
                        .license(new License().name("Proprietary").url("https://technova.com/terms")))
                .addSecurityItem(new SecurityRequirement().addList("BearerAuth"))
                .components(new Components()
                        .addSecuritySchemes("BearerAuth",
                                new SecurityScheme()
                                        .name("BearerAuth")
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                                        .description("Enter your JWT token in the format 'Bearer <token>'")));
    }
}

