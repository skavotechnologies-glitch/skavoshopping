package com.technova.coupon.service;

import com.technova.common.exception.BadRequestException;
import com.technova.common.exception.ConflictException;
import com.technova.common.exception.ResourceNotFoundException;
import com.technova.coupon.dto.CouponDto;
import com.technova.coupon.dto.ValidateCouponRequest;
import com.technova.coupon.dto.ValidateCouponResponse;
import com.technova.coupon.entity.Coupon;
import com.technova.coupon.entity.CouponType;
import com.technova.coupon.repository.CouponRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CouponService {

    private final CouponRepository couponRepository;

    public CouponService(CouponRepository couponRepository) {
        this.couponRepository = couponRepository;
    }

    @Transactional(readOnly = true)
    public ValidateCouponResponse validateCoupon(ValidateCouponRequest request) {
        Coupon coupon = couponRepository.findByCodeIgnoreCase(request.getCode().trim())
                .orElse(null);

        if (coupon == null || !coupon.isActive()) {
            return ValidateCouponResponse.invalid("Invalid or inactive coupon code.");
        }

        if (coupon.isExpired()) {
            return ValidateCouponResponse.invalid("This coupon has expired.");
        }

        if (coupon.isExhausted()) {
            return ValidateCouponResponse.invalid("This coupon has reached its maximum redemption limit.");
        }

        if (request.getSubtotal().compareTo(coupon.getMinOrderAmount()) < 0) {
            return ValidateCouponResponse.invalid("Minimum order amount of ₹" + coupon.getMinOrderAmount() + " required to use this coupon.");
        }

        BigDecimal discountAmount;
        if (coupon.getDiscountType() == CouponType.PERCENTAGE) {
            discountAmount = request.getSubtotal().multiply(coupon.getDiscountValue()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            if (coupon.getMaxDiscountAmount() != null && discountAmount.compareTo(coupon.getMaxDiscountAmount()) > 0) {
                discountAmount = coupon.getMaxDiscountAmount();
            }
        } else {
            discountAmount = coupon.getDiscountValue();
        }

        return new ValidateCouponResponse(
                true,
                coupon.getCode(),
                coupon.getDiscountType().name(),
                coupon.getDiscountValue(),
                discountAmount,
                "Coupon applied successfully! You save ₹" + discountAmount
        );
    }

    @Transactional(readOnly = true)
    public List<CouponDto> getAllCoupons() {
        return couponRepository.findAll().stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional
    public CouponDto createCoupon(CouponDto dto) {
        if (couponRepository.existsByCodeIgnoreCase(dto.getCode().trim())) {
            throw new ConflictException("Coupon code already exists: " + dto.getCode());
        }

        Coupon coupon = new Coupon();
        coupon.setCode(dto.getCode().trim().toUpperCase());
        coupon.setDiscountType(CouponType.valueOf(dto.getDiscountType().toUpperCase()));
        coupon.setDiscountValue(dto.getDiscountValue());
        coupon.setMinOrderAmount(dto.getMinOrderAmount() != null ? dto.getMinOrderAmount() : BigDecimal.ZERO);
        coupon.setMaxDiscountAmount(dto.getMaxDiscountAmount());
        coupon.setUsageLimit(dto.getUsageLimit());
        coupon.setExpiresAt(dto.getExpiresAt());
        coupon.setActive(dto.isActive());

        Coupon saved = couponRepository.save(coupon);
        return mapToDto(saved);
    }

    @Transactional
    public CouponDto updateCoupon(Long id, CouponDto dto) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found with id: " + id));

        coupon.setDiscountType(CouponType.valueOf(dto.getDiscountType().toUpperCase()));
        coupon.setDiscountValue(dto.getDiscountValue());
        coupon.setMinOrderAmount(dto.getMinOrderAmount() != null ? dto.getMinOrderAmount() : BigDecimal.ZERO);
        coupon.setMaxDiscountAmount(dto.getMaxDiscountAmount());
        coupon.setUsageLimit(dto.getUsageLimit());
        coupon.setExpiresAt(dto.getExpiresAt());
        coupon.setActive(dto.isActive());

        Coupon saved = couponRepository.save(coupon);
        return mapToDto(saved);
    }

    @Transactional
    public void deleteCoupon(Long id) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found with id: " + id));
        couponRepository.delete(coupon);
    }

    public CouponDto mapToDto(Coupon c) {
        CouponDto dto = new CouponDto();
        dto.setId(c.getId());
        dto.setCode(c.getCode());
        dto.setDiscountType(c.getDiscountType().name());
        dto.setDiscountValue(c.getDiscountValue());
        dto.setMinOrderAmount(c.getMinOrderAmount());
        dto.setMaxDiscountAmount(c.getMaxDiscountAmount());
        dto.setUsageLimit(c.getUsageLimit());
        dto.setTimesUsed(c.getTimesUsed());
        dto.setExpiresAt(c.getExpiresAt());
        dto.setActive(c.isActive());
        return dto;
    }
}

