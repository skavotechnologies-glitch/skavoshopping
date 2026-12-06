package com.technova.payment.dto;

import java.math.BigDecimal;

public class RazorpayOrderDto {
    private String razorpayOrderId;
    private String orderNumber;
    private BigDecimal amount;
    private Long amountInPaise;
    private String currency;
    private String keyId;
    private boolean serverOrderCreated;

    public RazorpayOrderDto() {}

    public RazorpayOrderDto(String razorpayOrderId, String orderNumber, BigDecimal amount, String currency, String keyId) {
        this(razorpayOrderId, orderNumber, amount, currency, keyId, razorpayOrderId != null);
    }

    public RazorpayOrderDto(String razorpayOrderId, String orderNumber, BigDecimal amount, String currency, String keyId, boolean serverOrderCreated) {
        this.razorpayOrderId = razorpayOrderId;
        this.orderNumber = orderNumber;
        this.amount = amount;
        this.amountInPaise = amount != null ? amount.multiply(BigDecimal.valueOf(100)).longValue() : 0L;
        this.currency = currency;
        this.keyId = keyId;
        this.serverOrderCreated = serverOrderCreated;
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
        this.amountInPaise = amount != null ? amount.multiply(BigDecimal.valueOf(100)).longValue() : 0L;
    }

    public Long getAmountInPaise() {
        return amountInPaise;
    }

    public void setAmountInPaise(Long amountInPaise) {
        this.amountInPaise = amountInPaise;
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

    public boolean isServerOrderCreated() {
        return serverOrderCreated;
    }

    public void setServerOrderCreated(boolean serverOrderCreated) {
        this.serverOrderCreated = serverOrderCreated;
    }
}
