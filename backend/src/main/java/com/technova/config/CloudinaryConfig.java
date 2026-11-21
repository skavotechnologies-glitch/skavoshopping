package com.technova.config;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class CloudinaryConfig {

    @Value("${technova.cloudinary.cloud-name:technova-media}")
    private String cloudName;

    @Value("${technova.cloudinary.api-key:123456789012345}")
    private String apiKey;

    @Value("${technova.cloudinary.api-secret:abcdefghijklmnopqrstuvwxyz0}")
    private String apiSecret;

    @Bean
    public Cloudinary cloudinary() {
        return new Cloudinary(ObjectUtils.asMap(
                "cloud_name", cloudName,
                "api_key", apiKey,
                "api_secret", apiSecret,
                "secure", true
        ));
    }
}

