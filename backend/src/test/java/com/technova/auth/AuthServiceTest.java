package com.technova.auth;

import com.technova.auth.dto.AuthResponse;
import com.technova.auth.dto.RegisterRequest;
import com.technova.auth.service.AuthService;
import com.technova.common.exception.ConflictException;
import com.technova.notification.service.EmailService;
import com.technova.security.JwtTokenProvider;
import com.technova.security.UserPrincipal;
import com.technova.user.entity.Role;
import com.technova.user.entity.RoleName;
import com.technova.user.entity.User;
import com.technova.user.repository.AddressRepository;
import com.technova.user.repository.PasswordResetTokenRepository;
import com.technova.user.repository.RoleRepository;
import com.technova.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

public class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RoleRepository roleRepository;

    @Mock
    private AddressRepository addressRepository;

    @Mock
    private PasswordResetTokenRepository resetTokenRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtTokenProvider tokenProvider;

    @Mock
    private EmailService emailService;

    @InjectMocks
    private AuthService authService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    @DisplayName("Registration with duplicate email should throw ConflictException")
    void testRegisterDuplicateEmail() {
        RegisterRequest req = new RegisterRequest();
        req.setFirstName("John");
        req.setLastName("Doe");
        req.setEmail("existing@technova.com");
        req.setPassword("Secret@123");

        when(userRepository.existsByEmail("existing@technova.com")).thenReturn(true);

        assertThrows(ConflictException.class, () -> authService.register(req));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Valid registration should hash password and return AuthResponse")
    void testRegisterSuccess() {
        RegisterRequest req = new RegisterRequest();
        req.setFirstName("New");
        req.setLastName("Customer");
        req.setEmail("new@technova.com");
        req.setPassword("PlainPassword123");

        Role role = new Role(RoleName.ROLE_CUSTOMER, "Customer role");
        User savedUser = new User("New", "Customer", "new@technova.com", null, "$2a$10$hashed");
        savedUser.setId(10L);
        savedUser.setRoles(Collections.singleton(role));

        when(userRepository.existsByEmail("new@technova.com")).thenReturn(false);
        when(roleRepository.findByName(RoleName.ROLE_CUSTOMER)).thenReturn(Optional.of(role));
        when(passwordEncoder.encode("PlainPassword123")).thenReturn("$2a$10$hashed");
        when(userRepository.save(any(User.class))).thenReturn(savedUser);

        Authentication auth = mock(Authentication.class);
        UserPrincipal principal = UserPrincipal.create(savedUser);
        when(auth.getPrincipal()).thenReturn(principal);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(tokenProvider.generateToken(any())).thenReturn("mocked.jwt.token");
        when(tokenProvider.generateRefreshToken(any())).thenReturn("mocked.refresh.token");

        AuthResponse resp = authService.register(req);

        assertNotNull(resp);
        assertEquals("mocked.jwt.token", resp.getToken());
        assertEquals("new@technova.com", resp.getUser().getEmail());
        verify(passwordEncoder).encode("PlainPassword123");
    }
}

