package com.technova.payment;

import com.technova.payment.service.PaymentService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class PaymentSignatureTest {

    @Test
    @DisplayName("HMAC-SHA256 signature computation should produce deterministic valid hex digest")
    void testHmacSha256SignatureComputation() {
        String data = "order_test_12345|pay_test_67890";
        String secret = "test_secret_technova_67890";

        String signature1 = PaymentService.calculateHmacSha256(data, secret);
        String signature2 = PaymentService.calculateHmacSha256(data, secret);

        assertNotNull(signature1);
        assertEquals(64, signature1.length(), "HMAC-SHA256 digest should be exactly 64 hex characters (256 bits)");
        assertEquals(signature1, signature2, "Signature must be deterministic for identical inputs");
    }

    @Test
    @DisplayName("HMAC-SHA256 signature should change when payload or secret changes")
    void testHmacSha256SignatureSensitivity() {
        String data1 = "order_test_12345|pay_test_67890";
        String data2 = "order_test_12345|pay_test_99999";
        String secret = "test_secret_technova_67890";

        String sig1 = PaymentService.calculateHmacSha256(data1, secret);
        String sig2 = PaymentService.calculateHmacSha256(data2, secret);

        assertNotEquals(sig1, sig2, "Different data must result in different cryptographic signatures");
    }
}

