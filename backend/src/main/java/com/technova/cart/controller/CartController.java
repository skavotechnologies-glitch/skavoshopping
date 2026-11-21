package com.technova.cart.controller;

import com.technova.cart.dto.AddToCartRequest;
import com.technova.cart.dto.CartDto;
import com.technova.cart.dto.MergeCartRequest;
import com.technova.cart.dto.UpdateCartItemRequest;
import com.technova.cart.service.CartService;
import com.technova.common.ApiResponse;
import com.technova.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/cart")
@Tag(name = "Shopping Cart", description = "Endpoints for managing customer cart items, recalculations, and merge")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    @Operation(summary = "Get current customer cart with recalculations")
    public ResponseEntity<ApiResponse<CartDto>> getCart(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String coupon) {
        CartDto cartDto = cartService.getCustomerCart(principal.getId(), coupon);
        return ResponseEntity.ok(ApiResponse.ok(cartDto));
    }

    @PostMapping("/items")
    @Operation(summary = "Add product to customer cart")
    public ResponseEntity<ApiResponse<CartDto>> addItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AddToCartRequest request) {
        CartDto cartDto = cartService.addItemToCart(principal.getId(), request);
        return ResponseEntity.ok(ApiResponse.ok("Item added to cart.", cartDto));
    }

    @PatchMapping("/items/{id}")
    @Operation(summary = "Update quantity of cart item")
    public ResponseEntity<ApiResponse<CartDto>> updateItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateCartItemRequest request) {
        CartDto cartDto = cartService.updateCartItem(principal.getId(), id, request.getQuantity());
        return ResponseEntity.ok(ApiResponse.ok("Cart item updated.", cartDto));
    }

    @PutMapping("/items/{id}")
    @Operation(summary = "Update quantity of cart item (PUT alias)")
    public ResponseEntity<ApiResponse<CartDto>> updateItemPut(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateCartItemRequest request) {
        return updateItem(principal, id, request);
    }

    @DeleteMapping("/items/{id}")
    @Operation(summary = "Remove item from cart")
    public ResponseEntity<ApiResponse<CartDto>> removeItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        CartDto cartDto = cartService.removeCartItem(principal.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok("Item removed from cart.", cartDto));
    }

    @DeleteMapping("/clear")
    @Operation(summary = "Clear all items in cart")
    public ResponseEntity<ApiResponse<Void>> clearCart(@AuthenticationPrincipal UserPrincipal principal) {
        cartService.clearCart(principal.getId());
        return ResponseEntity.ok(ApiResponse.ok("Cart cleared.", null));
    }

    @PostMapping("/merge")
    @Operation(summary = "Merge guest local cart items into customer account")
    public ResponseEntity<ApiResponse<CartDto>> mergeCart(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody MergeCartRequest request) {
        CartDto cartDto = cartService.mergeGuestCart(principal.getId(), request);
        return ResponseEntity.ok(ApiResponse.ok("Cart merged successfully.", cartDto));
    }

    @PostMapping("/apply-coupon")
    @Operation(summary = "Apply promo coupon to active customer cart")
    public ResponseEntity<ApiResponse<CartDto>> applyCoupon(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody java.util.Map<String, String> body) {
        String code = body != null ? body.get("code") : null;
        Long userId = principal != null ? principal.getId() : 1L;
        CartDto cartDto = cartService.getCustomerCart(userId, code);
        return ResponseEntity.ok(ApiResponse.ok("Coupon applied successfully.", cartDto));
    }
}

