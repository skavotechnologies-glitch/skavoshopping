package com.technova.auth.controller;

import com.technova.auth.dto.*;
import com.technova.auth.service.AuthService;
import com.technova.common.ApiResponse;
import com.technova.security.UserPrincipal;
import com.technova.user.dto.UserProfileDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping({"/api/v1/auth", "/api/v1/admin/auth"})
@Tag(name = "Authentication", description = "Endpoints for customer registration, authentication, sessions, and password recovery")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @Operation(summary = "Register customer account")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletResponse response) {
        AuthResponse authResponse = authService.register(request);
        setAuthCookie(response, authResponse.getToken());
        return ResponseEntity.ok(ApiResponse.ok("Registration successful. Welcome to TECHNOVA!", authResponse));
    }

    @PostMapping("/login")
    @Operation(summary = "Login customer or admin")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest servletRequest,
            HttpServletResponse response) {
        AuthResponse authResponse = authService.login(request);

        // If logging in via admin portal endpoint, enforce admin role privilege
        if (servletRequest.getRequestURI().contains("/admin/")) {
            boolean isAdmin = authResponse.getUser() != null &&
                    authResponse.getUser().getRoles() != null &&
                    authResponse.getUser().getRoles().contains("ROLE_ADMIN");
            if (!isAdmin) {
                throw new AccessDeniedException("Access denied. Administrator privileges required.");
            }
        }

        setAuthCookie(response, authResponse.getToken());
        return ResponseEntity.ok(ApiResponse.ok("Login successful.", authResponse));
    }

    @PostMapping("/logout")
    @Operation(summary = "Logout user and invalidate cookie")
    public ResponseEntity<ApiResponse<Void>> logout(HttpServletResponse response) {
        Cookie cookie = new Cookie("technova_jwt", null);
        cookie.setHttpOnly(true);
        cookie.setSecure(false);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
        return ResponseEntity.ok(ApiResponse.ok("Logged out successfully.", null));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Initiate password recovery email")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.forgotPassword(request);
        return ResponseEntity.ok(ApiResponse.ok("If an account exists for this email, password reset instructions have been dispatched.", null));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password using verified recovery token")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(ApiResponse.ok("Your password has been securely reset. Please log in with your new credentials.", null));
    }

    @GetMapping("/me")
    @Operation(summary = "Get currently authenticated user profile")
    public ResponseEntity<ApiResponse<UserProfileDto>> getCurrentUser(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Unauthenticated"));
        }
        UserProfileDto profile = authService.getCurrentUserProfile(userPrincipal.getUsername());
        return ResponseEntity.ok(ApiResponse.ok(profile));
    }

    private void setAuthCookie(HttpServletResponse response, String token) {
        Cookie cookie = new Cookie("technova_jwt", token);
        cookie.setHttpOnly(true);
        cookie.setSecure(false); // set true in production SSL
        cookie.setPath("/");
        cookie.setMaxAge(7 * 24 * 3600); // 7 days
        response.addCookie(cookie);
    }
}

