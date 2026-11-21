package com.technova.payment.dto;

import jakarta.validation.constraints.NotBlank;

public class CodPaymentRequest {

    @NotBlank(message = "Order number is required")
    private String orderNumber;

    public CodPaymentRequest() {}

    public String getOrderNumber() {
        return orderNumber;
    }

    public void setOrderNumber(String orderNumber) {
        this.orderNumber = orderNumber;
    }
}

