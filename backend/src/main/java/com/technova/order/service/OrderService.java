package com.technova.order.service;

import com.technova.cart.dto.AddToCartRequest;
import com.technova.cart.dto.CartDto;
import com.technova.cart.entity.Cart;
import com.technova.cart.entity.CartItem;
import com.technova.cart.repository.CartRepository;
import com.technova.cart.service.CartService;
import com.technova.common.PagedResponse;
import com.technova.common.exception.BadRequestException;
import com.technova.common.exception.ResourceNotFoundException;
import com.technova.coupon.entity.Coupon;
import com.technova.coupon.entity.CouponType;
import com.technova.coupon.repository.CouponRepository;
import com.technova.inventory.service.InventoryService;
import com.technova.order.dto.*;
import com.technova.order.entity.*;
import com.technova.order.repository.OrderItemRepository;
import com.technova.order.repository.OrderRepository;
import com.technova.order.repository.OrderStatusHistoryRepository;
import com.technova.order.repository.ShipmentRepository;
import com.technova.payment.dto.RazorpayOrderDto;
import com.technova.payment.service.PaymentService;
import com.technova.product.entity.Product;
import com.technova.product.entity.ProductVariant;
import com.technova.product.repository.ProductRepository;
import com.technova.product.repository.ProductVariantRepository;
import com.technova.user.dto.AddressDto;
import com.technova.user.entity.User;
import com.technova.user.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final OrderStatusHistoryRepository statusHistoryRepository;
    private final ShipmentRepository shipmentRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final CartService cartService;
    private final InventoryService inventoryService;
    private final CouponRepository couponRepository;
    private final PaymentService paymentService;

    private static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("2999.00");
    private static final BigDecimal STANDARD_SHIPPING_FEE = new BigDecimal("149.00");
    private static final BigDecimal TAX_RATE = new BigDecimal("0.18");

    public OrderService(
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            OrderStatusHistoryRepository statusHistoryRepository,
            ShipmentRepository shipmentRepository,
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            UserRepository userRepository,
            CartRepository cartRepository,
            CartService cartService,
            InventoryService inventoryService,
            CouponRepository couponRepository,
            PaymentService paymentService) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.statusHistoryRepository = statusHistoryRepository;
        this.shipmentRepository = shipmentRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.userRepository = userRepository;
        this.cartRepository = cartRepository;
        this.cartService = cartService;
        this.inventoryService = inventoryService;
        this.couponRepository = couponRepository;
        this.paymentService = paymentService;
    }

    @Transactional
    public OrderDto createCustomerOrder(Long userId, CreateOrderRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        List<AddToCartRequest> itemRequests = request.getItems();
        boolean isFromCart = false;

        // If no direct items provided, use active cart items
        if (itemRequests == null || itemRequests.isEmpty()) {
            Cart cart = cartService.getOrCreateUserCart(userId);
            if (cart.getItems().isEmpty()) {
                throw new BadRequestException("Your cart is empty. Please add items before checking out.");
            }
            itemRequests = new ArrayList<>();
            for (CartItem ci : cart.getItems()) {
                AddToCartRequest req = new AddToCartRequest();
                req.setProductId(ci.getProduct().getId());
                if (ci.getVariant() != null) req.setVariantId(ci.getVariant().getId());
                req.setQuantity(ci.getQuantity());
                itemRequests.add(req);
            }
            isFromCart = true;
        }

        Order order = buildAndPersistOrder(user, null, null, null, request, itemRequests);

        // If checkout was from cart, clear the user's cart
        if (isFromCart) {
            cartService.clearCart(userId);
        }

        OrderDto dto = mapToDto(order);

        // If Razorpay payment method, generate Razorpay payment order
        if (order.getPaymentMethod() == PaymentMethod.RAZORPAY) {
            RazorpayOrderDto rzp = paymentService.createRazorpayOrder(order.getOrderNumber());
            dto.setRazorpayOrderId(rzp.getRazorpayOrderId());
            dto.setRazorpayKeyId(rzp.getKeyId());
        }

        return dto;
    }

    @Transactional
    public OrderDto createGuestOrder(CreateOrderRequest request) {
        if (request.getGuestEmail() == null || request.getGuestEmail().isBlank()) {
            throw new BadRequestException("Email is required for guest checkout.");
        }
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new BadRequestException("No items provided for guest checkout.");
        }

        Order order = buildAndPersistOrder(
                null,
                request.getGuestEmail().toLowerCase().trim(),
                request.getGuestName() != null ? request.getGuestName().trim() : request.getShippingAddress().getFullName(),
                request.getGuestPhone() != null ? request.getGuestPhone().trim() : request.getShippingAddress().getPhone(),
                request,
                request.getItems()
        );

        OrderDto dto = mapToDto(order);

        if (order.getPaymentMethod() == PaymentMethod.RAZORPAY) {
            RazorpayOrderDto rzp = paymentService.createRazorpayOrder(order.getOrderNumber());
            dto.setRazorpayOrderId(rzp.getRazorpayOrderId());
            dto.setRazorpayKeyId(rzp.getKeyId());
        }

        return dto;
    }

    private Order buildAndPersistOrder(
            User user,
            String guestEmail,
            String guestName,
            String guestPhone,
            CreateOrderRequest request,
            List<AddToCartRequest> itemRequests) {

        String orderNumber = generateOrderNumber();

        Order order = new Order();
        order.setOrderNumber(orderNumber);
        order.setUser(user);
        order.setGuestEmail(guestEmail);
        order.setGuestName(guestName);
        order.setGuestPhone(guestPhone);

        // Address
        AddressDto addr = request.getShippingAddress();
        order.setShippingFullName(addr.getFullName().trim());
        order.setShippingPhone(addr.getPhone().trim());
        order.setShippingStreet(addr.getStreetAddress().trim());
        order.setShippingCity(addr.getCity().trim());
        order.setShippingState(addr.getState().trim());
        order.setShippingPostalCode(addr.getPostalCode().trim());
        order.setShippingCountry(addr.getCountry() != null ? addr.getCountry() : "India");
        order.setNotes(request.getNotes());

        PaymentMethod method;
        try {
            method = PaymentMethod.valueOf(request.getPaymentMethod().toUpperCase().trim());
        } catch (Exception e) {
            method = PaymentMethod.UPI_QR;
        }
        order.setPaymentMethod(method);
        order.setTransactionId(request.getTransactionId());
        order.setPaymentProof(request.getPaymentProof());
        if (method == PaymentMethod.UPI_QR || method == PaymentMethod.QR) {
            order.setPaymentStatus(PaymentStatus.PENDING);
            order.setOrderStatus(OrderStatus.PENDING);
        }

        // Validate products, calculate pricing, check inventory, and create snapshots
        BigDecimal subtotal = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();

        for (AddToCartRequest itemReq : itemRequests) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + itemReq.getProductId()));

            if (!product.isActive()) {
                throw new BadRequestException("Product '" + product.getName() + "' is no longer active.");
            }

            ProductVariant variant = null;
            if (itemReq.getVariantId() != null) {
                variant = variantRepository.findById(itemReq.getVariantId())
                        .orElseThrow(() -> new ResourceNotFoundException("Variant not found with id: " + itemReq.getVariantId()));
            }

            BigDecimal unitPrice = product.getSellingPrice();
            if (variant != null && variant.getAdditionalPrice() != null) {
                unitPrice = unitPrice.add(variant.getAdditionalPrice());
            }

            // Deduct inventory atomically
            inventoryService.deductStockForOrder(product, variant, itemReq.getQuantity(), orderNumber);

            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(itemReq.getQuantity()));

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setVariant(variant);
            orderItem.setProductName(product.getName());
            orderItem.setProductSku(variant != null ? variant.getSku() : product.getSku());
            orderItem.setProductImageUrl(product.getImages() != null && !product.getImages().isEmpty()
                    ? product.getImages().get(0).getImageUrl()
                    : "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80");
            orderItem.setUnitPrice(unitPrice);
            orderItem.setQuantity(itemReq.getQuantity());
            orderItem.setTotalPrice(lineTotal);

            orderItems.add(orderItem);
            subtotal = subtotal.add(lineTotal);
        }

        order.setItems(orderItems);
        order.setSubtotal(subtotal);

        // Discount via Coupon
        BigDecimal discount = BigDecimal.ZERO;
        if (request.getCouponCode() != null && !request.getCouponCode().isBlank()) {
            Optional<Coupon> couponOpt = couponRepository.findByCodeIgnoreCase(request.getCouponCode().trim());
            if (couponOpt.isPresent()) {
                Coupon coupon = couponOpt.get();
                if (coupon.isActive() && !coupon.isExpired() && !coupon.isExhausted() && subtotal.compareTo(coupon.getMinOrderAmount()) >= 0) {
                    if (coupon.getDiscountType() == CouponType.PERCENTAGE) {
                        discount = subtotal.multiply(coupon.getDiscountValue()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                        if (coupon.getMaxDiscountAmount() != null && discount.compareTo(coupon.getMaxDiscountAmount()) > 0) {
                            discount = coupon.getMaxDiscountAmount();
                        }
                    } else {
                        discount = coupon.getDiscountValue();
                    }
                    coupon.setTimesUsed(coupon.getTimesUsed() + 1);
                    couponRepository.save(coupon);
                }
            }
        }
        order.setDiscountAmount(discount);

        // Shipping Fee
        BigDecimal shipping = BigDecimal.ZERO;
        if (subtotal.compareTo(FREE_SHIPPING_THRESHOLD) < 0) {
            shipping = STANDARD_SHIPPING_FEE;
        }
        order.setShippingFee(shipping);

        // Taxes (18% GST)
        BigDecimal taxable = subtotal.subtract(discount).max(BigDecimal.ZERO);
        BigDecimal tax = taxable.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        order.setTaxAmount(tax);

        // Total
        BigDecimal total = taxable.add(shipping).add(tax).setScale(2, RoundingMode.HALF_UP);
        order.setTotalAmount(total);

        // Initial statuses
        if (method == PaymentMethod.COD) {
            order.setOrderStatus(OrderStatus.CONFIRMED);
            order.setPaymentStatus(PaymentStatus.PENDING);
        } else {
            order.setOrderStatus(OrderStatus.PENDING);
            order.setPaymentStatus(PaymentStatus.PENDING);
        }

        Order savedOrder = orderRepository.save(order);

        // Create initial timeline
        String initialComment = method == PaymentMethod.COD
                ? "Order confirmed via Cash on Delivery."
                : "Order initialized. Awaiting payment authorization.";

        OrderStatusHistory history = new OrderStatusHistory(
                savedOrder,
                savedOrder.getOrderStatus(),
                initialComment,
                user != null ? user.getEmail() : "GUEST"
        );
        statusHistoryRepository.save(history);

        return savedOrder;
    }

    @Transactional(readOnly = true)
    public PagedResponse<OrderDto> getCustomerOrders(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size));
        Page<Order> orderPage = orderRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        List<OrderDto> content = orderPage.getContent().stream().map(this::mapToDto).collect(Collectors.toList());

        return new PagedResponse<>(
                content,
                orderPage.getNumber(),
                orderPage.getSize(),
                orderPage.getTotalElements(),
                orderPage.getTotalPages(),
                orderPage.isLast()
        );
    }

    @Transactional(readOnly = true)
    public OrderDto getOrderDetails(Long userId, String idOrNumber) {
        Order order = findOrderByIdOrNumber(idOrNumber);

        // Verify ownership
        if (userId != null && (order.getUser() == null || !order.getUser().getId().equals(userId))) {
            throw new BadRequestException("Unauthorized access to this order.");
        }

        return mapToDto(order);
    }

    @Transactional(readOnly = true)
    public OrderDto getGuestOrder(String orderNumber, String email) {
        Order order = orderRepository.findByOrderNumberAndGuestEmail(orderNumber.trim(), email.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Guest order not found matching order number and email."));
        return mapToDto(order);
    }

    @Transactional
    public OrderDto cancelOrder(Long userId, Long orderId, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        if (userId != null && (order.getUser() == null || !order.getUser().getId().equals(userId))) {
            throw new BadRequestException("Unauthorized to cancel this order.");
        }

        if (order.getOrderStatus() == OrderStatus.SHIPPED || order.getOrderStatus() == OrderStatus.DELIVERED) {
            throw new BadRequestException("Cannot cancel order once it has been shipped or delivered. Please initiate a return instead.");
        }

        if (order.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Order is already cancelled.");
        }

        // Restore inventory for each item
        for (OrderItem item : order.getItems()) {
            inventoryService.restoreStockForOrder(item.getProduct(), item.getVariant(), item.getQuantity(), order.getOrderNumber());
        }

        order.setOrderStatus(OrderStatus.CANCELLED);
        Order saved = orderRepository.save(order);

        OrderStatusHistory history = new OrderStatusHistory(
                saved,
                OrderStatus.CANCELLED,
                "Order cancelled by customer. Reason: " + (reason != null ? reason : "Customer request"),
                userId != null ? "CUSTOMER" : "GUEST"
        );
        statusHistoryRepository.save(history);

        return mapToDto(saved);
    }

    @Transactional(readOnly = true)
    public OrderTrackingDto trackOrder(String idOrNumber) {
        Order order = findOrderByIdOrNumber(idOrNumber);
        OrderTrackingDto tracking = new OrderTrackingDto();
        tracking.setOrderNumber(order.getOrderNumber());
        tracking.setOrderStatus(order.getOrderStatus().name());
        tracking.setPaymentStatus(order.getPaymentStatus().name());

        Optional<Shipment> shipmentOpt = shipmentRepository.findByOrderId(order.getId());
        if (shipmentOpt.isPresent()) {
            Shipment s = shipmentOpt.get();
            tracking.setCarrier(s.getCarrier());
            tracking.setTrackingNumber(s.getTrackingNumber());
            tracking.setEstimatedDelivery(s.getEstimatedDelivery());
            tracking.setShippedAt(s.getShippedAt());
            tracking.setDeliveredAt(s.getDeliveredAt());
        } else {
            tracking.setCarrier("TECHNOVA Express Logistics");
            tracking.setTrackingNumber("TRK-" + order.getOrderNumber().replace("TN-", ""));
            tracking.setEstimatedDelivery(LocalDate.now().plusDays(3));
        }

        List<OrderDto.OrderStatusHistoryDto> timeline = order.getStatusHistory().stream().map(h ->
            new OrderDto.OrderStatusHistoryDto(h.getStatus().name(), h.getComment(), h.getCreatedBy(), h.getCreatedAt())
        ).collect(Collectors.toList());
        tracking.setTimeline(timeline);

        return tracking;
    }

    private Order findOrderByIdOrNumber(String idOrNumber) {
        try {
            Long id = Long.parseLong(idOrNumber);
            return orderRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
        } catch (NumberFormatException e) {
            return orderRepository.findByOrderNumber(idOrNumber.trim())
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found with number: " + idOrNumber));
        }
    }

    private String generateOrderNumber() {
        String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        int randPart = 1000 + new Random().nextInt(9000);
        return "TN-" + datePart + "-" + randPart;
    }

    public OrderDto mapToDto(Order o) {
        OrderDto dto = new OrderDto();
        dto.setId(o.getId());
        dto.setOrderNumber(o.getOrderNumber());
        if (o.getUser() != null) {
            dto.setUserId(o.getUser().getId());
            dto.setCustomerName(o.getUser().getFullName());
            dto.setCustomerEmail(o.getUser().getEmail());
            dto.setCustomerPhone(o.getUser().getPhone());
        } else {
            dto.setCustomerName(o.getGuestName());
            dto.setCustomerEmail(o.getGuestEmail());
            dto.setCustomerPhone(o.getGuestPhone());
        }

        dto.setSubtotal(o.getSubtotal());
        dto.setTaxAmount(o.getTaxAmount());
        dto.setShippingFee(o.getShippingFee());
        dto.setDiscountAmount(o.getDiscountAmount());
        dto.setTotalAmount(o.getTotalAmount());
        dto.setOrderStatus(o.getOrderStatus().name());
        dto.setPaymentStatus(o.getPaymentStatus().name());
        dto.setPaymentMethod(o.getPaymentMethod() != null ? o.getPaymentMethod().name() : "UPI_QR");
        dto.setTransactionId(o.getTransactionId());
        dto.setPaymentProof(o.getPaymentProof());
        dto.setNotes(o.getNotes());
        dto.setCreatedAt(o.getCreatedAt());
        dto.setUpdatedAt(o.getUpdatedAt());

        Optional<Shipment> shipmentOpt = shipmentRepository.findByOrderId(o.getId());
        if (shipmentOpt.isPresent()) {
            dto.setCarrier(shipmentOpt.get().getCarrier());
            dto.setTrackingNumber(shipmentOpt.get().getTrackingNumber());
            dto.setEstimatedDelivery(shipmentOpt.get().getEstimatedDelivery());
        }

        // Address
        AddressDto ad = new AddressDto();
        ad.setFullName(o.getShippingFullName());
        ad.setPhone(o.getShippingPhone());
        ad.setStreetAddress(o.getShippingStreet());
        ad.setCity(o.getShippingCity());
        ad.setState(o.getShippingState());
        ad.setPostalCode(o.getShippingPostalCode());
        ad.setCountry(o.getShippingCountry());
        dto.setShippingAddress(ad);

        // Items
        if (o.getItems() != null) {
            List<OrderItemDto> itemDtos = o.getItems().stream().map(i -> {
                OrderItemDto idto = new OrderItemDto();
                idto.setId(i.getId());
                idto.setProductId(i.getProduct().getId());
                idto.setProductName(i.getProductName());
                idto.setProductSku(i.getProductSku());
                idto.setProductImageUrl(i.getProductImageUrl());
                if (i.getVariant() != null) idto.setVariantId(i.getVariant().getId());
                idto.setUnitPrice(i.getUnitPrice());
                idto.setQuantity(i.getQuantity());
                idto.setTotalPrice(i.getTotalPrice());
                return idto;
            }).collect(Collectors.toList());
            dto.setItems(itemDtos);
        }

        // Timeline
        if (o.getStatusHistory() != null) {
            List<OrderDto.OrderStatusHistoryDto> historyDtos = o.getStatusHistory().stream().map(h ->
                new OrderDto.OrderStatusHistoryDto(h.getStatus().name(), h.getComment(), h.getCreatedBy(), h.getCreatedAt())
            ).collect(Collectors.toList());
            dto.setStatusHistory(historyDtos);
        }

        return dto;
    }
}

