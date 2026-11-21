package com.technova.coupon.controller;

import com.technova.common.ApiResponse;
import com.technova.coupon.dto.ValidateCouponRequest;
import com.technova.coupon.dto.ValidateCouponResponse;
import com.technova.coupon.service.CouponService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/coupons")
@Tag(name = "Coupons", description = "Endpoints for coupon redemption and validity check")
public class CouponController {

    private final CouponService couponService;

    public CouponController(CouponService couponService) {
        this.couponService = couponService;
    }

    @PostMapping("/validate")
    @Operation(summary = "Validate promo code and calculate discount amount")
    public ResponseEntity<ApiResponse<ValidateCouponResponse>> validateCoupon(@Valid @RequestBody ValidateCouponRequest request) {
        ValidateCouponResponse response = couponService.validateCoupon(request);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}

