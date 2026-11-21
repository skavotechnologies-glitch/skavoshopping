package com.technova.wishlist.controller;

import com.technova.common.ApiResponse;
import com.technova.security.UserPrincipal;
import com.technova.wishlist.dto.WishlistDto;
import com.technova.wishlist.service.WishlistService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/customers/me/wishlist")
@Tag(name = "Wishlist", description = "Endpoints for customer wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    @Operation(summary = "Get current customer wishlist")
    public ResponseEntity<ApiResponse<WishlistDto>> getWishlist(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(wishlistService.getCustomerWishlist(principal.getId())));
    }

    @PostMapping
    @Operation(summary = "Add or toggle product in wishlist via request body")
    public ResponseEntity<ApiResponse<WishlistDto>> addWishlistItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody java.util.Map<String, Object> body) {
        Long productId = null;
        if (body != null && body.get("productId") != null) {
            productId = Long.valueOf(body.get("productId").toString());
        }
        if (productId == null) {
            throw new com.technova.common.exception.BadRequestException("productId is required");
        }
        WishlistDto dto = wishlistService.toggleWishlistItem(principal.getId(), productId);
        return ResponseEntity.ok(ApiResponse.ok("Wishlist updated.", dto));
    }

    @PostMapping("/{productId}")
    @Operation(summary = "Toggle or add product to wishlist")
    public ResponseEntity<ApiResponse<WishlistDto>> toggleWishlistItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long productId) {
        WishlistDto dto = wishlistService.toggleWishlistItem(principal.getId(), productId);
        return ResponseEntity.ok(ApiResponse.ok("Wishlist updated.", dto));
    }

    @DeleteMapping("/{productId}")
    @Operation(summary = "Remove product from wishlist")
    public ResponseEntity<ApiResponse<WishlistDto>> removeWishlistItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long productId) {
        WishlistDto dto = wishlistService.removeItem(principal.getId(), productId);
        return ResponseEntity.ok(ApiResponse.ok("Item removed from wishlist.", dto));
    }
}

