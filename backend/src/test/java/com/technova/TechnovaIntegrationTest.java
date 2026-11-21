package com.technova;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
public class TechnovaIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("Public products catalog endpoint should be accessible anonymously with 200 OK")
    void testPublicProductsEndpoint() throws Exception {
        mockMvc.perform(get("/api/v1/products")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content").isArray());
    }

    @Test
    @DisplayName("Admin dashboard endpoint should reject unauthenticated requests with 403 Forbidden")
    void testAdminEndpointUnauthenticated() throws Exception {
        mockMvc.perform(get("/api/v1/admin/dashboard")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Admin dashboard endpoint should return 403 Forbidden when accessed by customer role")
    @WithMockUser(roles = "CUSTOMER")
    void testAdminEndpointForbiddenForCustomer() throws Exception {
        mockMvc.perform(get("/api/v1/admin/dashboard")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Admin dashboard endpoint should succeed with 200 OK when accessed by admin role")
    @WithMockUser(roles = "ADMIN")
    void testAdminEndpointAllowedForAdmin() throws Exception {
        mockMvc.perform(get("/api/v1/admin/dashboard")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
