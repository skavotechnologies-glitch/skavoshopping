package com.technova.payment.controller;

import com.technova.common.ApiResponse;
import com.technova.common.exception.BadRequestException;
import com.technova.payment.dto.CodPaymentRequest;
import com.technova.payment.dto.RazorpayOrderDto;
import com.technova.payment.dto.RazorpayVerifyRequest;
import com.technova.payment.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/payments")
@Tag(name = "Payments", description = "Endpoints for Razorpay payment integration, COD confirmation, and webhooks")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/razorpay/create-order")
    @Operation(summary = "Create Razorpay payment order for checkout")
    public ResponseEntity<ApiResponse<RazorpayOrderDto>> createRazorpayOrder(
            @RequestParam(required = false) String orderNumber,
            @RequestBody(required = false) Map<String, Object> body) {

        String ordNum = orderNumber;
        BigDecimal amount = null;
        String currency = "INR";
        String receipt = null;

        if (body != null) {
            if (body.get("orderNumber") != null) {
                ordNum = body.get("orderNumber").toString();
            }
            if (body.get("amount") != null) {
                amount = new BigDecimal(body.get("amount").toString());
            }
            if (body.get("currency") != null) {
                currency = body.get("currency").toString();
            }
            if (body.get("receipt") != null) {
                receipt = body.get("receipt").toString();
            }
        }

        if (ordNum != null && !ordNum.isBlank() && !ordNum.startsWith("rcpt_")) {
            RazorpayOrderDto dto = paymentService.createRazorpayOrder(ordNum);
            return ResponseEntity.ok(ApiResponse.ok("Razorpay order initiated.", dto));
        } else if (amount != null) {
            RazorpayOrderDto dto = paymentService.createRazorpayOrderDirect(amount, currency, receipt);
            return ResponseEntity.ok(ApiResponse.ok("Razorpay order initiated.", dto));
        } else {
            throw new BadRequestException("Either orderNumber or amount must be specified to create Razorpay order.");
        }
    }

    @PostMapping("/razorpay/verify")
    @Operation(summary = "Verify Razorpay payment signature and capture payment")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyPayment(@RequestBody Map<String, Object> body) {
        RazorpayVerifyRequest request = new RazorpayVerifyRequest();
        request.setRazorpayOrderId((String) body.get("razorpayOrderId"));
        request.setRazorpayPaymentId((String) body.get("razorpayPaymentId"));
        request.setRazorpaySignature((String) body.get("razorpaySignature"));

        String ordNum = (String) body.get("orderNumber");
        if (ordNum == null && body.get("orderId") != null) {
            ordNum = body.get("orderId").toString();
        }
        request.setOrderNumber(ordNum);

        boolean verified = paymentService.verifyRazorpayPayment(request);

        Map<String, Object> result = new HashMap<>();
        result.put("verified", verified);
        result.put("paymentId", request.getRazorpayPaymentId());
        result.put("message", "Payment verified and captured successfully.");

        return ResponseEntity.ok(ApiResponse.ok("Payment verified and captured successfully.", result));
    }

    @PostMapping("/razorpay/webhook")
    @Operation(summary = "Handle incoming server-to-server Razorpay webhooks")
    public ResponseEntity<ApiResponse<Void>> handleWebhook(
            @RequestBody String payload,
            @RequestHeader(value = "X-Razorpay-Signature", defaultValue = "test_webhook") String signature) {
        paymentService.processWebhook(payload, signature);
        return ResponseEntity.ok(ApiResponse.ok("Webhook processed.", null));
    }

    @PostMapping("/cod")
    @Operation(summary = "Confirm Cash on Delivery payment selection")
    public ResponseEntity<ApiResponse<Void>> confirmCodPayment(@RequestBody(required = false) Map<String, Object> body) {
        String ordNum = null;
        if (body != null) {
            if (body.get("orderNumber") != null) {
                ordNum = body.get("orderNumber").toString();
            } else if (body.get("orderId") != null) {
                ordNum = body.get("orderId").toString();
            }
        }
        if (ordNum == null || ordNum.isBlank()) {
            throw new BadRequestException("Order identifier (orderNumber or orderId) is required for COD confirmation.");
        }
        paymentService.confirmCodPayment(ordNum);
        return ResponseEntity.ok(ApiResponse.ok("Cash on Delivery order confirmed.", null));
    }
}
