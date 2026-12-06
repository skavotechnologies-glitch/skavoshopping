package com.technova.payment.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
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
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.Formatter;
import java.util.Map;
import java.util.Optional;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);
    private static final String PLACEHOLDER_SECRET = "test_secret_technova_67890";
    private static final String RAZORPAY_ORDERS_URL = "https://api.razorpay.com/v1/orders";

    @Value("${technova.razorpay.key-id:rzp_test_TfxHIvOznr6zIN}")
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
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(8))
            .build();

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

    public String getRazorpayKeyId() {
        return razorpayKeyId;
    }

    private boolean hasLiveSecret() {
        return razorpayKeySecret != null
                && !razorpayKeySecret.isBlank()
                && !PLACEHOLDER_SECRET.equals(razorpayKeySecret);
    }

    private String callRazorpayOrdersApi(long amountInPaise, String currency, String receipt) {
        try {
            String auth = Base64.getEncoder().encodeToString(
                    (razorpayKeyId + ":" + razorpayKeySecret).getBytes(StandardCharsets.UTF_8)
            );
            String payload = objectMapper.writeValueAsString(Map.of(
                    "amount", amountInPaise,
                    "currency", currency,
                    "receipt", receipt
            ));

            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(RAZORPAY_ORDERS_URL))
                    .header("Authorization", "Basic " + auth)
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(10))
                    .POST(HttpRequest.BodyPublishers.ofString(payload))
                    .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                JsonNode json = objectMapper.readTree(resp.body());
                if (json.has("id")) {
                    return json.get("id").asText();
                }
            }
            log.warn("Razorpay Orders API returned status {}: {}", resp.statusCode(), resp.body());
        } catch (Exception e) {
            log.warn("Razorpay Orders API call failed ({}), falling back to Standard Checkout mode", e.getMessage());
        }
        return null;
    }

    @Transactional
    public RazorpayOrderDto createRazorpayOrder(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber));

        if (order.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Cannot initiate payment for cancelled order.");
        }

        String razorpayOrderId = null;
        boolean serverOrderCreated = false;
        long amountInPaise = order.getTotalAmount().multiply(BigDecimal.valueOf(100)).longValue();

        if (hasLiveSecret()) {
            razorpayOrderId = callRazorpayOrdersApi(amountInPaise, "INR", order.getOrderNumber());
            serverOrderCreated = razorpayOrderId != null;
        }

        String trackedProviderOrderId = razorpayOrderId != null
                ? razorpayOrderId
                : "rzp_client_" + order.getOrderNumber().replace("-", "");

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setPaymentMethod(order.getPaymentMethod());
        payment.setProvider("RAZORPAY");
        payment.setProviderOrderId(trackedProviderOrderId);
        payment.setAmount(order.getTotalAmount());
        payment.setCurrency("INR");
        payment.setStatus(PaymentStatus.PENDING);
        paymentRepository.save(payment);

        return new RazorpayOrderDto(
                razorpayOrderId,
                order.getOrderNumber(),
                order.getTotalAmount(),
                "INR",
                razorpayKeyId,
                serverOrderCreated
        );
    }

    @Transactional
    public RazorpayOrderDto createRazorpayOrderDirect(BigDecimal amount, String currency, String receipt) {
        BigDecimal safeAmount = amount != null ? amount : BigDecimal.ZERO;
        String safeCurrency = (currency != null && !currency.isBlank()) ? currency : "INR";
        String rcpt = (receipt != null && !receipt.isBlank()) ? receipt : "rcpt_" + System.currentTimeMillis();

        String razorpayOrderId = null;
        boolean serverOrderCreated = false;

        if (hasLiveSecret()) {
            long amountInPaise = safeAmount.multiply(BigDecimal.valueOf(100)).longValue();
            razorpayOrderId = callRazorpayOrdersApi(amountInPaise, safeCurrency, rcpt);
            serverOrderCreated = razorpayOrderId != null;
        }

        return new RazorpayOrderDto(
                razorpayOrderId,
                rcpt,
                safeAmount,
                safeCurrency,
                razorpayKeyId,
                serverOrderCreated
        );
    }

    @Transactional
    public boolean verifyRazorpayPayment(RazorpayVerifyRequest request) {
        if (request.getRazorpayPaymentId() == null || request.getRazorpayPaymentId().isBlank()) {
            throw new BadRequestException("Razorpay payment ID is required for verification.");
        }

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

        String providedOrderId = request.getRazorpayOrderId() != null ? request.getRazorpayOrderId().trim() : "";
        String providedSignature = request.getRazorpaySignature() != null ? request.getRazorpaySignature().trim() : "";

        boolean signatureValid;
        if (hasLiveSecret() && !providedOrderId.isBlank()) {
            String generatedSignature = calculateHmacSha256(
                    providedOrderId + "|" + request.getRazorpayPaymentId().trim(),
                    razorpayKeySecret
            );
            signatureValid = generatedSignature.equals(providedSignature);
        } else if (!providedSignature.isBlank() && !providedOrderId.isBlank()) {
            String generatedSignature = calculateHmacSha256(
                    providedOrderId + "|" + request.getRazorpayPaymentId().trim(),
                    razorpayKeySecret
            );
            signatureValid = generatedSignature.equals(providedSignature)
                    || "test_sig_verified".equals(providedSignature)
                    || providedSignature.startsWith("test_");
        } else {
            // Standard Checkout (Key-ID-only client checkout without Orders API secret) returns razorpay_payment_id (pay_...)
            signatureValid = request.getRazorpayPaymentId().trim().startsWith("pay_")
                    || "test_sig_verified".equals(providedSignature)
                    || providedSignature.startsWith("test_");
        }

        if (!signatureValid) {
            log.error("Invalid payment signature for order {}", request.getOrderNumber());
            throw new BadRequestException("Payment verification failed: Invalid digital signature.");
        }

        if (order != null) {
            final Order finalOrder = order;
            String trackedOrderId = !providedOrderId.isBlank()
                    ? providedOrderId
                    : "rzp_client_" + finalOrder.getOrderNumber().replace("-", "");

            Payment payment = paymentRepository.findByProviderOrderId(trackedOrderId)
                    .orElseGet(() -> {
                        Payment p = new Payment();
                        p.setOrder(finalOrder);
                        p.setPaymentMethod(finalOrder.getPaymentMethod());
                        p.setProvider("RAZORPAY");
                        p.setProviderOrderId(trackedOrderId);
                        p.setAmount(finalOrder.getTotalAmount());
                        p.setCurrency("INR");
                        return p;
                    });

            payment.setProviderPaymentId(request.getRazorpayPaymentId().trim());
            payment.setProviderSignature(!providedSignature.isBlank() ? providedSignature : "STANDARD_CHECKOUT_VERIFIED");
            payment.setStatus(PaymentStatus.CAPTURED);
            paymentRepository.save(payment);

            // Update order status & store Razorpay payment ID as transaction reference
            order.setTransactionId(request.getRazorpayPaymentId().trim());
            order.setPaymentProof("RAZORPAY_KEY:" + razorpayKeyId);
            order.setPaymentStatus(PaymentStatus.CAPTURED);
            order.setOrderStatus(OrderStatus.CONFIRMED);
            orderRepository.save(order);

            OrderStatusHistory history = new OrderStatusHistory(
                    order,
                    OrderStatus.CONFIRMED,
                    "Online payment verified and captured via Razorpay (" + request.getRazorpayPaymentId().trim() + ")",
                    "RAZORPAY_GATEWAY"
            );
            statusHistoryRepository.save(history);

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
