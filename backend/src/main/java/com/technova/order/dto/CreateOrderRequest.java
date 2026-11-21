package com.technova.order.dto;

import com.technova.cart.dto.AddToCartRequest;
import com.technova.user.dto.AddressDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class CreateOrderRequest {

    // For Guest checkouts
    private String guestEmail;
    private String guestName;
    private String guestPhone;

    @Valid
    @NotNull(message = "Shipping address is required")
    private AddressDto shippingAddress;

    @NotBlank(message = "Payment method is required (RAZORPAY or COD)")
    private String paymentMethod; // RAZORPAY or COD

    private String couponCode;
    private String idempotencyKey;
    private String notes;
    private String transactionId;
    private String paymentProof;

    // Optional list of direct items (for guest checkout or direct buy-now)
    private List<AddToCartRequest> items;

    public CreateOrderRequest() {}

    public String getGuestEmail() {
        return guestEmail;
    }

    public void setGuestEmail(String guestEmail) {
        this.guestEmail = guestEmail;
    }

    public void setCustomerEmail(String email) {
        if (this.guestEmail == null || this.guestEmail.isBlank()) {
            this.guestEmail = email;
        }
    }

    public void setEmail(String email) {
        if (this.guestEmail == null || this.guestEmail.isBlank()) {
            this.guestEmail = email;
        }
    }

    public String getGuestName() {
        return guestName;
    }

    public void setGuestName(String guestName) {
        this.guestName = guestName;
    }

    public void setCustomerName(String name) {
        if (this.guestName == null || this.guestName.isBlank()) {
            this.guestName = name;
        }
    }

    public String getGuestPhone() {
        return guestPhone;
    }

    public void setGuestPhone(String guestPhone) {
        this.guestPhone = guestPhone;
    }

    public void setCustomerPhone(String phone) {
        if (this.guestPhone == null || this.guestPhone.isBlank()) {
            this.guestPhone = phone;
        }
    }

    public AddressDto getShippingAddress() {
        return shippingAddress;
    }

    public void setShippingAddress(AddressDto shippingAddress) {
        this.shippingAddress = shippingAddress;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getCouponCode() {
        return couponCode;
    }

    public void setCouponCode(String couponCode) {
        this.couponCode = couponCode;
    }

    public String getIdempotencyKey() {
        return idempotencyKey;
    }

    public void setIdempotencyKey(String idempotencyKey) {
        this.idempotencyKey = idempotencyKey;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public List<AddToCartRequest> getItems() {
        return items;
    }

    public void setItems(List<AddToCartRequest> items) {
        this.items = items;
    }

    public String getTransactionId() {
        return transactionId;
    }

    public void setTransactionId(String transactionId) {
        this.transactionId = transactionId;
    }

    public String getPaymentProof() {
        return paymentProof;
    }

    public void setPaymentProof(String paymentProof) {
        this.paymentProof = paymentProof;
    }
}

