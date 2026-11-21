package com.technova.user.controller;

import com.technova.auth.service.AuthService;
import com.technova.common.ApiResponse;
import com.technova.common.exception.BadRequestException;
import com.technova.common.exception.ResourceNotFoundException;
import com.technova.security.UserPrincipal;
import com.technova.user.dto.AddressDto;
import com.technova.user.dto.ChangePasswordRequest;
import com.technova.user.dto.UpdateProfileRequest;
import com.technova.user.dto.UserProfileDto;
import com.technova.user.entity.Address;
import com.technova.user.entity.User;
import com.technova.user.repository.AddressRepository;
import com.technova.user.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/customers/me")
@Tag(name = "Customer Account", description = "Endpoints for customer profile, addresses, and account security")
public class CustomerMeController {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final AuthService authService;
    private final PasswordEncoder passwordEncoder;

    public CustomerMeController(
            UserRepository userRepository,
            AddressRepository addressRepository,
            AuthService authService,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.addressRepository = addressRepository;
        this.authService = authService;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/profile")
    @Operation(summary = "Get current customer profile")
    public ResponseEntity<ApiResponse<UserProfileDto>> getProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(authService.getCurrentUserProfile(principal.getUsername())));
    }

    @PutMapping("/profile")
    @Operation(summary = "Update customer name and phone")
    public ResponseEntity<ApiResponse<UserProfileDto>> updateProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateProfileRequest request) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setFirstName(request.getFirstName().trim());
        user.setLastName(request.getLastName().trim());
        user.setPhone(request.getPhone());
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.ok("Profile updated successfully", authService.mapToProfileDto(user)));
    }

    @PostMapping("/change-password")
    @Operation(summary = "Change password for authenticated user")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ChangePasswordRequest request) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password does not match.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.ok("Password updated successfully.", null));
    }

    @GetMapping("/addresses")
    @Operation(summary = "List saved addresses for authenticated user")
    public ResponseEntity<ApiResponse<List<AddressDto>>> getAddresses(@AuthenticationPrincipal UserPrincipal principal) {
        List<Address> addresses = addressRepository.findByUserIdOrderByDefaultAddressDescCreatedAtDesc(principal.getId());
        List<AddressDto> dtos = addresses.stream().map(this::mapAddress).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok(dtos));
    }

    @PostMapping("/addresses")
    @Transactional
    @Operation(summary = "Add new saved delivery address")
    public ResponseEntity<ApiResponse<AddressDto>> addAddress(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AddressDto dto) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Address address = new Address();
        address.setUser(user);
        address.setFullName(dto.getFullName());
        address.setPhone(dto.getPhone());
        address.setStreetAddress(dto.getStreetAddress());
        address.setCity(dto.getCity());
        address.setState(dto.getState());
        address.setPostalCode(dto.getPostalCode());
        address.setCountry(dto.getCountry() != null ? dto.getCountry() : "India");
        address.setAddressType(dto.getAddressType() != null ? dto.getAddressType() : "HOME");
        address.setDefaultAddress(dto.isDefaultAddress());

        if (dto.isDefaultAddress()) {
            List<Address> existing = addressRepository.findByUserIdOrderByDefaultAddressDescCreatedAtDesc(user.getId());
            for (Address a : existing) {
                a.setDefaultAddress(false);
                addressRepository.save(a);
            }
        }

        Address saved = addressRepository.save(address);
        return ResponseEntity.ok(ApiResponse.ok("Address added successfully.", mapAddress(saved)));
    }

    @DeleteMapping("/addresses/{id}")
    @Operation(summary = "Delete saved address")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        Address address = addressRepository.findByIdAndUserId(id, principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found or unauthorized"));
        addressRepository.delete(address);
        return ResponseEntity.ok(ApiResponse.ok("Address removed successfully.", null));
    }

    private AddressDto mapAddress(Address a) {
        AddressDto ad = new AddressDto();
        ad.setId(a.getId());
        ad.setFullName(a.getFullName());
        ad.setPhone(a.getPhone());
        ad.setStreetAddress(a.getStreetAddress());
        ad.setCity(a.getCity());
        ad.setState(a.getState());
        ad.setPostalCode(a.getPostalCode());
        ad.setCountry(a.getCountry());
        ad.setAddressType(a.getAddressType());
        ad.setDefaultAddress(a.isDefaultAddress());
        return ad;
    }
}

