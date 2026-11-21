package com.technova.payment.dto;

import java.math.BigDecimal;

public class RazorpayOrderDto {
    private String razorpayOrderId;
    private String orderNumber;
    private BigDecimal amount;
    private String currency;
    private String keyId;

    public RazorpayOrderDto() {}

    public RazorpayOrderDto(String razorpayOrderId, String orderNumber, BigDecimal amount, String currency, String keyId) {
        this.razorpayOrderId = razorpayOrderId;
        this.orderNumber = orderNumber;
        this.amount = amount;
        this.currency = currency;
        this.keyId = keyId;
    }

    public String getRazorpayOrderId() {
        return razorpayOrderId;
    }

    public void setRazorpayOrderId(String razorpayOrderId) {
        this.razorpayOrderId = razorpayOrderId;
    }

    public String getOrderNumber() {
        return orderNumber;
    }

    public void setOrderNumber(String orderNumber) {
        this.orderNumber = orderNumber;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getKeyId() {
        return keyId;
    }

    public void setKeyId(String keyId) {
        this.keyId = keyId;
    }
}

