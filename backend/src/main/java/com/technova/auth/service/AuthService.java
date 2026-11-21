package com.technova.auth.service;

import com.technova.auth.dto.*;
import com.technova.common.exception.BadRequestException;
import com.technova.common.exception.ConflictException;
import com.technova.common.exception.ResourceNotFoundException;
import com.technova.notification.service.EmailService;
import com.technova.security.JwtTokenProvider;
import com.technova.user.dto.AddressDto;
import com.technova.user.dto.UserProfileDto;
import com.technova.user.entity.Address;
import com.technova.user.entity.PasswordResetToken;
import com.technova.user.entity.Role;
import com.technova.user.entity.RoleName;
import com.technova.user.entity.User;
import com.technova.user.repository.AddressRepository;
import com.technova.user.repository.PasswordResetTokenRepository;
import com.technova.user.repository.RoleRepository;
import com.technova.user.repository.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final AddressRepository addressRepository;
    private final PasswordResetTokenRepository resetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final EmailService emailService;

    public AuthService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            AddressRepository addressRepository,
            PasswordResetTokenRepository resetTokenRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtTokenProvider tokenProvider,
            EmailService emailService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.addressRepository = addressRepository;
        this.resetTokenRepository = resetTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.emailService = emailService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("Email is already registered: " + request.getEmail());
        }

        User user = new User(
                request.getFirstName().trim(),
                request.getLastName().trim(),
                request.getEmail().toLowerCase().trim(),
                request.getPhone(),
                passwordEncoder.encode(request.getPassword())
        );

        Role customerRole = roleRepository.findByName(RoleName.ROLE_CUSTOMER)
                .orElseGet(() -> roleRepository.save(new Role(RoleName.ROLE_CUSTOMER, "Standard Customer")));
        user.setRoles(Collections.singleton(customerRole));

        User savedUser = userRepository.save(user);

        // Authenticate new user automatically
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        SecurityContextHolder.getContext().setAuthentication(authentication);

        String jwt = tokenProvider.generateToken(authentication);
        String refreshToken = tokenProvider.generateRefreshToken(savedUser.getEmail());

        emailService.sendWelcomeEmail(savedUser.getEmail(), savedUser.getFullName());

        return new AuthResponse(jwt, refreshToken, mapToProfileDto(savedUser));
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail().toLowerCase().trim(),
                        request.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);
        String refreshToken = tokenProvider.generateRefreshToken(request.getEmail().toLowerCase().trim());

        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + request.getEmail()));

        return new AuthResponse(jwt, refreshToken, mapToProfileDto(user));
    }

    public void forgotPassword(ForgotPasswordRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail().toLowerCase().trim());
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            String token = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
            Instant expiry = Instant.now().plus(1, ChronoUnit.HOURS);

            PasswordResetToken resetToken = new PasswordResetToken(user, token, expiry);
            resetTokenRepository.save(resetToken);

            emailService.sendPasswordResetEmail(user.getEmail(), token);
        }
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetToken resetToken = resetTokenRepository.findByTokenAndUsedFalse(request.getToken().trim())
                .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token."));

        if (resetToken.isExpired()) {
            throw new BadRequestException("Password reset token has expired.");
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        resetToken.setUsed(true);
        resetTokenRepository.save(resetToken);
    }

    @Transactional(readOnly = true)
    public UserProfileDto getCurrentUserProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
        return mapToProfileDto(user);
    }

    public UserProfileDto mapToProfileDto(User user) {
        UserProfileDto dto = new UserProfileDto();
        dto.setId(user.getId());
        dto.setFirstName(user.getFirstName());
        dto.setLastName(user.getLastName());
        dto.setFullName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setActive(user.isActive());
        dto.setCreatedAt(user.getCreatedAt());

        Set<String> roles = user.getRoles().stream()
                .map(role -> role.getName().name())
                .collect(Collectors.toSet());
        dto.setRoles(roles);

        List<Address> addresses = addressRepository.findByUserIdOrderByDefaultAddressDescCreatedAtDesc(user.getId());
        List<AddressDto> addressDtos = addresses.stream().map(addr -> {
            AddressDto ad = new AddressDto();
            ad.setId(addr.getId());
            ad.setFullName(addr.getFullName());
            ad.setPhone(addr.getPhone());
            ad.setStreetAddress(addr.getStreetAddress());
            ad.setCity(addr.getCity());
            ad.setState(addr.getState());
            ad.setPostalCode(addr.getPostalCode());
            ad.setCountry(addr.getCountry());
            ad.setAddressType(addr.getAddressType());
            ad.setDefaultAddress(addr.isDefaultAddress());
            return ad;
        }).collect(Collectors.toList());
        dto.setAddresses(addressDtos);

        return dto;
    }
}

