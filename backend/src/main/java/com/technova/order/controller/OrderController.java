package com.technova.order.controller;

import com.technova.common.ApiResponse;
import com.technova.common.PagedResponse;
import com.technova.order.dto.CreateOrderRequest;
import com.technova.order.dto.OrderDto;
import com.technova.order.dto.OrderTrackingDto;
import com.technova.order.service.OrderService;
import com.technova.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/orders")
@Tag(name = "Orders", description = "Endpoints for customer and guest order placement, history, tracking, and cancellation")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @Operation(summary = "Place order for authenticated customer")
    public ResponseEntity<ApiResponse<OrderDto>> createOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateOrderRequest request) {
        OrderDto order = orderService.createCustomerOrder(principal.getId(), request);
        return ResponseEntity.ok(ApiResponse.ok("Order placed successfully.", order));
    }

    @PostMapping("/guest")
    @Operation(summary = "Place guest order without customer account")
    public ResponseEntity<ApiResponse<OrderDto>> createGuestOrder(@Valid @RequestBody CreateOrderRequest request) {
        OrderDto order = orderService.createGuestOrder(request);
        return ResponseEntity.ok(ApiResponse.ok("Guest order placed successfully.", order));
    }

    @GetMapping
    @Operation(summary = "List order history for authenticated customer")
    public ResponseEntity<ApiResponse<PagedResponse<OrderDto>>> getCustomerOrders(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PagedResponse<OrderDto> orders = orderService.getCustomerOrders(principal.getId(), page, size);
        return ResponseEntity.ok(ApiResponse.ok(orders));
    }

    @GetMapping("/{idOrNumber}")
    @Operation(summary = "Get order details for authenticated customer")
    public ResponseEntity<ApiResponse<OrderDto>> getOrderDetails(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String idOrNumber) {
        OrderDto order = orderService.getOrderDetails(principal != null ? principal.getId() : null, idOrNumber);
        return ResponseEntity.ok(ApiResponse.ok(order));
    }

    @GetMapping("/guest/{orderNumber}")
    @Operation(summary = "Look up guest order by order number and email")
    public ResponseEntity<ApiResponse<OrderDto>> getGuestOrder(
            @PathVariable String orderNumber,
            @RequestParam String email) {
        OrderDto order = orderService.getGuestOrder(orderNumber, email);
        return ResponseEntity.ok(ApiResponse.ok(order));
    }

    @GetMapping("/{idOrNumber}/track")
    @Operation(summary = "Track shipment lifecycle and order status timeline")
    public ResponseEntity<ApiResponse<OrderTrackingDto>> trackOrder(@PathVariable String idOrNumber) {
        OrderTrackingDto tracking = orderService.trackOrder(idOrNumber);
        return ResponseEntity.ok(ApiResponse.ok(tracking));
    }

    @RequestMapping(value = "/{id}/cancel", method = {RequestMethod.POST, RequestMethod.PUT})
    @Operation(summary = "Cancel order if not yet shipped")
    public ResponseEntity<ApiResponse<OrderDto>> cancelOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @RequestParam(required = false) String reason,
            @RequestBody(required = false) java.util.Map<String, String> body) {
        String cancelReason = reason;
        if (cancelReason == null && body != null && body.get("reason") != null) {
            cancelReason = body.get("reason");
        }
        OrderDto order = orderService.cancelOrder(principal != null ? principal.getId() : null, id, cancelReason);
        return ResponseEntity.ok(ApiResponse.ok("Order cancelled and inventory restored.", order));
    }
}

