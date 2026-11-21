package com.technova.notification.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Async
    public void sendWelcomeEmail(String toEmail, String name) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("Welcome to TECHNOVA — Discover Technology. Experience Innovation.");
            message.setText("Hello " + name + ",\n\nWelcome to TECHNOVA! Your account is active. Explore the latest flagship gadgets, curated sound systems, and ultra-high performance hardware.\n\nHappy Shopping,\nThe TECHNOVA Team");
            mailSender.send(message);
            log.info("Welcome email sent to: {}", toEmail);
        } catch (Exception e) {
            log.warn("Could not dispatch welcome email to {} (mail server simulation active): {}", toEmail, e.getMessage());
        }
    }

    @Async
    public void sendPasswordResetEmail(String toEmail, String resetToken) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("TECHNOVA Password Reset Request");
            message.setText("We received a request to reset your TECHNOVA password.\n\nUse the reset token below in your app:\n" + resetToken + "\n\nThis token will expire in 1 hour. If you did not request this, please ignore this email.\n\nBest regards,\nTECHNOVA Security Team");
            mailSender.send(message);
            log.info("Password reset email sent to: {}", toEmail);
        } catch (Exception e) {
            log.warn("Could not dispatch password reset email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Async
    public void sendOrderConfirmationEmail(String toEmail, String orderNumber, String amount) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("TECHNOVA Order Confirmed: #" + orderNumber);
            message.setText("Thank you for your order! Your order #" + orderNumber + " totaling ₹" + amount + " has been successfully confirmed and is being packed.\n\nTrack your delivery in real-time under Your Orders.\n\nTECHNOVA Logistics");
            mailSender.send(message);
            log.info("Order confirmation email sent to: {}", toEmail);
        } catch (Exception e) {
            log.warn("Could not dispatch order confirmation email to {}: {}", toEmail, e.getMessage());
        }
    }
}

