package com.technova.coupon;

import com.technova.coupon.dto.ValidateCouponRequest;
import com.technova.coupon.dto.ValidateCouponResponse;
import com.technova.coupon.entity.Coupon;
import com.technova.coupon.entity.CouponType;
import com.technova.coupon.repository.CouponRepository;
import com.technova.coupon.service.CouponService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

public class CouponServiceTest {

    @Mock
    private CouponRepository couponRepository;

    @InjectMocks
    private CouponService couponService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    @DisplayName("Percentage coupon should calculate correct discount with max cap enforcement")
    void testPercentageCouponWithMaxCap() {
        Coupon coupon = new Coupon();
        coupon.setCode("TECH10");
        coupon.setDiscountType(CouponType.PERCENTAGE);
        coupon.setDiscountValue(new BigDecimal("10.00"));
        coupon.setMinOrderAmount(new BigDecimal("1000.00"));
        coupon.setMaxDiscountAmount(new BigDecimal("500.00")); // Capped at 500
        coupon.setActive(true);

        when(couponRepository.findByCodeIgnoreCase("TECH10")).thenReturn(Optional.of(coupon));

        ValidateCouponRequest req = new ValidateCouponRequest();
        req.setCode("TECH10");
        req.setSubtotal(new BigDecimal("10000.00")); // 10% would be 1000, but capped at 500

        ValidateCouponResponse res = couponService.validateCoupon(req);
        assertTrue(res.isValid());
        assertEquals(new BigDecimal("500.00"), res.getDiscountAmount());
    }

    @Test
    @DisplayName("Coupon should reject if subtotal is below minimum order requirement")
    void testCouponRejectionBelowMinOrder() {
        Coupon coupon = new Coupon();
        coupon.setCode("WELCOME500");
        coupon.setDiscountType(CouponType.FIXED);
        coupon.setDiscountValue(new BigDecimal("500.00"));
        coupon.setMinOrderAmount(new BigDecimal("2999.00"));
        coupon.setActive(true);

        when(couponRepository.findByCodeIgnoreCase("WELCOME500")).thenReturn(Optional.of(coupon));

        ValidateCouponRequest req = new ValidateCouponRequest();
        req.setCode("WELCOME500");
        req.setSubtotal(new BigDecimal("1500.00")); // Below 2999

        ValidateCouponResponse res = couponService.validateCoupon(req);
        assertFalse(res.isValid());
        assertTrue(res.getMessage().contains("Minimum order amount"));
    }

    @Test
    @DisplayName("Expired coupon should be rejected")
    void testExpiredCouponRejection() {
        Coupon coupon = new Coupon();
        coupon.setCode("EXPIRED");
        coupon.setDiscountType(CouponType.PERCENTAGE);
        coupon.setDiscountValue(new BigDecimal("20.00"));
        coupon.setExpiresAt(Instant.now().minus(2, ChronoUnit.DAYS)); // Expired 2 days ago
        coupon.setActive(true);

        when(couponRepository.findByCodeIgnoreCase("EXPIRED")).thenReturn(Optional.of(coupon));

        ValidateCouponRequest req = new ValidateCouponRequest();
        req.setCode("EXPIRED");
        req.setSubtotal(new BigDecimal("5000.00"));

        ValidateCouponResponse res = couponService.validateCoupon(req);
        assertFalse(res.isValid());
        assertTrue(res.getMessage().contains("expired"));
    }
}

