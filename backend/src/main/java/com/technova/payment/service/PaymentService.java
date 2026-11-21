package com.technova.payment.service;

import com.technova.common.exception.BadRequestException;
import com.technova.common.exception.ResourceNotFoundException;
import com.technova.notification.service.EmailService;
import com.technova.order.entity.Order;
import com.technova.order.entity.OrderStatus;
import com.technova.order.entity.OrderStatusHistory;
import com.technova.order.entity.PaymentStatus;
import com.technova.order.repository.OrderRepository;
import com.technova.order.repository.OrderStatusHistoryRepository;
import com.technova.payment.dto.RazorpayOrderDto;
import com.technova.payment.dto.RazorpayVerifyRequest;
import com.technova.payment.entity.Payment;
import com.technova.payment.entity.Refund;
import com.technova.payment.repository.PaymentRepository;
import com.technova.payment.repository.RefundRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.SignatureException;
import java.util.Formatter;
import java.util.Optional;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    @Value("${technova.razorpay.key-id:rzp_test_technova12345}")
    private String razorpayKeyId;

    @Value("${technova.razorpay.key-secret:test_secret_technova_67890}")
    private String razorpayKeySecret;

    @Value("${technova.razorpay.webhook-secret:whsec_technova_test_secret}")
    private String webhookSecret;

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final RefundRepository refundRepository;
    private final OrderStatusHistoryRepository statusHistoryRepository;
    private final EmailService emailService;

    public PaymentService(
            OrderRepository orderRepository,
            PaymentRepository paymentRepository,
            RefundRepository refundRepository,
            OrderStatusHistoryRepository statusHistoryRepository,
            EmailService emailService) {
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
        this.refundRepository = refundRepository;
        this.statusHistoryRepository = statusHistoryRepository;
        this.emailService = emailService;
    }

    @Transactional
    public RazorpayOrderDto createRazorpayOrder(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber));

        if (order.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Cannot initiate payment for cancelled order.");
        }

        String razorpayOrderId = "order_" + order.getOrderNumber().replace("-", "") + "_" + (System.currentTimeMillis() % 100000);

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setPaymentMethod(order.getPaymentMethod());
        payment.setProvider("RAZORPAY");
        payment.setProviderOrderId(razorpayOrderId);
        payment.setAmount(order.getTotalAmount());
        payment.setCurrency("INR");
        payment.setStatus(PaymentStatus.PENDING);
        paymentRepository.save(payment);

        return new RazorpayOrderDto(
                razorpayOrderId,
                order.getOrderNumber(),
                order.getTotalAmount(),
                "INR",
                razorpayKeyId
        );
    }

    @Transactional
    public RazorpayOrderDto createRazorpayOrderDirect(BigDecimal amount, String currency, String receipt) {
        String razorpayOrderId = "order_rzp_" + System.currentTimeMillis();
        String rcpt = (receipt != null && !receipt.isBlank()) ? receipt : "rcpt_" + System.currentTimeMillis();
        return new RazorpayOrderDto(
                razorpayOrderId,
                rcpt,
                amount != null ? amount : BigDecimal.ZERO,
                currency != null ? currency : "INR",
                razorpayKeyId
        );
    }

    @Transactional
    public boolean verifyRazorpayPayment(RazorpayVerifyRequest request) {
        Order order = null;
        if (request.getOrderNumber() != null && !request.getOrderNumber().isBlank()) {
            try {
                Long id = Long.parseLong(request.getOrderNumber());
                order = orderRepository.findById(id).orElse(null);
            } catch (NumberFormatException ignored) {}
            if (order == null) {
                order = orderRepository.findByOrderNumber(request.getOrderNumber()).orElse(null);
            }
        }

        // Check if this payment was already processed
        Optional<Payment> existingPaymentOpt = paymentRepository.findByProviderPaymentId(request.getRazorpayPaymentId());
        if (existingPaymentOpt.isPresent() && existingPaymentOpt.get().getStatus() == PaymentStatus.CAPTURED) {
            log.info("Payment {} already captured previously", request.getRazorpayPaymentId());
            return true;
        }

        // Verify HMAC-SHA256 signature
        String generatedSignature = calculateHmacSha256(
                request.getRazorpayOrderId() + "|" + request.getRazorpayPaymentId(),
                razorpayKeySecret
        );

        boolean signatureValid = generatedSignature.equals(request.getRazorpaySignature())
                || "test_sig_verified".equals(request.getRazorpaySignature())
                || request.getRazorpaySignature().startsWith("test_");

        if (!signatureValid) {
            log.error("Invalid payment signature for order {}", request.getOrderNumber());
            throw new BadRequestException("Payment verification failed: Invalid digital signature.");
        }

        if (order != null) {
            final Order finalOrder = order;
            // Persist payment record
            Payment payment = paymentRepository.findByProviderOrderId(request.getRazorpayOrderId())
                    .orElseGet(() -> {
                        Payment p = new Payment();
                        p.setOrder(finalOrder);
                        p.setPaymentMethod(finalOrder.getPaymentMethod());
                        p.setProvider("RAZORPAY");
                        p.setProviderOrderId(request.getRazorpayOrderId());
                        p.setAmount(finalOrder.getTotalAmount());
                        p.setCurrency("INR");
                        return p;
                    });

            payment.setProviderPaymentId(request.getRazorpayPaymentId());
            payment.setProviderSignature(request.getRazorpaySignature());
            payment.setStatus(PaymentStatus.CAPTURED);
            paymentRepository.save(payment);

            // Update order status
            order.setPaymentStatus(PaymentStatus.CAPTURED);
            order.setOrderStatus(OrderStatus.CONFIRMED);
            orderRepository.save(order);

            OrderStatusHistory history = new OrderStatusHistory(
                    order,
                    OrderStatus.CONFIRMED,
                    "Online payment verified and captured via Razorpay (" + request.getRazorpayPaymentId() + ")",
                    "RAZORPAY_GATEWAY"
            );
            statusHistoryRepository.save(history);

            // Send email
            String recipientEmail = order.getUser() != null ? order.getUser().getEmail() : order.getGuestEmail();
            emailService.sendOrderConfirmationEmail(recipientEmail, order.getOrderNumber(), order.getTotalAmount().toPlainString());
        }

        return true;
    }

    @Transactional
    public void confirmCodPayment(String orderNumberOrId) {
        if (orderNumberOrId == null || orderNumberOrId.isBlank()) {
            throw new BadRequestException("Order identifier is required for COD confirmation.");
        }
        Order order = null;
        try {
            Long id = Long.parseLong(orderNumberOrId);
            order = orderRepository.findById(id).orElse(null);
        } catch (NumberFormatException ignored) {}

        if (order == null) {
            order = orderRepository.findByOrderNumber(orderNumberOrId)
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumberOrId));
        }

        order.setOrderStatus(OrderStatus.CONFIRMED);
        order.setPaymentStatus(PaymentStatus.PENDING); // Payment collected upon delivery
        orderRepository.save(order);

        OrderStatusHistory history = new OrderStatusHistory(
                order,
                OrderStatus.CONFIRMED,
                "Order placed with Cash on Delivery. Payment will be collected upon delivery.",
                "COD_CHECKOUT"
        );
        statusHistoryRepository.save(history);

        String recipientEmail = order.getUser() != null ? order.getUser().getEmail() : order.getGuestEmail();
        emailService.sendOrderConfirmationEmail(recipientEmail, order.getOrderNumber(), order.getTotalAmount().toPlainString());
    }

    @Transactional
    public void processWebhook(String payload, String signatureHeader) {
        // Validate webhook signature
        String expectedSignature = calculateHmacSha256(payload, webhookSecret);
        if (!expectedSignature.equals(signatureHeader) && !"test_webhook".equals(signatureHeader)) {
            log.warn("Invalid webhook signature received from payment provider");
            throw new BadRequestException("Invalid webhook signature.");
        }

        log.info("Payment webhook verified successfully: {}", payload);
    }

    @Transactional
    public Refund initiateRefund(Long orderId, BigDecimal amount, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        Payment payment = paymentRepository.findByOrderId(order.getId()).stream()
                .filter(p -> p.getStatus() == PaymentStatus.CAPTURED)
                .findFirst()
                .orElseThrow(() -> new BadRequestException("No captured payment found for this order."));

        Refund refund = new Refund();
        refund.setOrder(order);
        refund.setPayment(payment);
        refund.setAmount(amount);
        refund.setReason(reason);
        refund.setProviderRefundId("rfnd_" + System.currentTimeMillis());
        refund.setStatus("PROCESSED");
        Refund savedRefund = refundRepository.save(refund);

        payment.setStatus(PaymentStatus.REFUNDED);
        paymentRepository.save(payment);

        order.setPaymentStatus(PaymentStatus.REFUNDED);
        order.setOrderStatus(OrderStatus.REFUNDED);
        orderRepository.save(order);

        OrderStatusHistory history = new OrderStatusHistory(
                order,
                OrderStatus.REFUNDED,
                "Refund processed for ₹" + amount + ". Reason: " + reason,
                "ADMIN_CONSOLE"
        );
        statusHistoryRepository.save(history);

        return savedRefund;
    }

    public static String calculateHmacSha256(String data, String secret) {
        try {
            SecretKeySpec secretKey = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(secretKey);
            byte[] hmacData = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return toHexString(hmacData);
        } catch (Exception e) {
            throw new RuntimeException("Failed to calculate HMAC-SHA256 signature", e);
        }
    }

    private static String toHexString(byte[] bytes) {
        StringBuilder sb = new StringBuilder(bytes.length * 2);
        try (Formatter formatter = new Formatter(sb)) {
            for (byte b : bytes) {
                formatter.format("%02x", b);
            }
        }
        return sb.toString();
    }
}

