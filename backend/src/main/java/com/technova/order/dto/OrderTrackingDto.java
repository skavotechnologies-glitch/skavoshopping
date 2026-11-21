package com.technova.order.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public class OrderTrackingDto {
    private String orderNumber;
    private String orderStatus;
    private String paymentStatus;
    private String carrier;
    private String trackingNumber;
    private LocalDate estimatedDelivery;
    private Instant shippedAt;
    private Instant deliveredAt;
    private List<OrderDto.OrderStatusHistoryDto> timeline;

    public OrderTrackingDto() {}

    public String getOrderNumber() {
        return orderNumber;
    }

    public void setOrderNumber(String orderNumber) {
        this.orderNumber = orderNumber;
    }

    public String getOrderStatus() {
        return orderStatus;
    }

    public void setOrderStatus(String orderStatus) {
        this.orderStatus = orderStatus;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public String getCarrier() {
        return carrier;
    }

    public void setCarrier(String carrier) {
        this.carrier = carrier;
    }

    public String getTrackingNumber() {
        return trackingNumber;
    }

    public void setTrackingNumber(String trackingNumber) {
        this.trackingNumber = trackingNumber;
    }

    public LocalDate getEstimatedDelivery() {
        return estimatedDelivery;
    }

    public void setEstimatedDelivery(LocalDate estimatedDelivery) {
        this.estimatedDelivery = estimatedDelivery;
    }

    public Instant getShippedAt() {
        return shippedAt;
    }

    public void setShippedAt(Instant shippedAt) {
        this.shippedAt = shippedAt;
    }

    public Instant getDeliveredAt() {
        return deliveredAt;
    }

    public void setDeliveredAt(Instant deliveredAt) {
        this.deliveredAt = deliveredAt;
    }

    public List<OrderDto.OrderStatusHistoryDto> getTimeline() {
        return timeline;
    }

    public void setTimeline(List<OrderDto.OrderStatusHistoryDto> timeline) {
        this.timeline = timeline;
    }
}

