package com.technova.coupon.dto;

import java.math.BigDecimal;

public class ValidateCouponResponse {
    private boolean valid;
    private String code;
    private String discountType;
    private BigDecimal discountValue;
    private BigDecimal discountAmount;
    private String message;

    public ValidateCouponResponse() {}

    public ValidateCouponResponse(boolean valid, String code, String discountType, BigDecimal discountValue, BigDecimal discountAmount, String message) {
        this.valid = valid;
        this.code = code;
        this.discountType = discountType;
        this.discountValue = discountValue;
        this.discountAmount = discountAmount;
        this.message = message;
    }

    public static ValidateCouponResponse invalid(String message) {
        return new ValidateCouponResponse(false, null, null, BigDecimal.ZERO, BigDecimal.ZERO, message);
    }

    public boolean isValid() {
        return valid;
    }

    public void setValid(boolean valid) {
        this.valid = valid;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getDiscountType() {
        return discountType;
    }

    public void setDiscountType(String discountType) {
        this.discountType = discountType;
    }

    public BigDecimal getDiscountValue() {
        return discountValue;
    }

    public void setDiscountValue(BigDecimal discountValue) {
        this.discountValue = discountValue;
    }

    public BigDecimal getDiscountAmount() {
        return discountAmount;
    }

    public void setDiscountAmount(BigDecimal discountAmount) {
        this.discountAmount = discountAmount;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}

