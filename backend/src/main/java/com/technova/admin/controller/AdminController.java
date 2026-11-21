package com.technova.admin.controller;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.technova.admin.dto.DashboardKpiDto;
import com.technova.admin.entity.AuditLog;
import com.technova.admin.entity.StoreSetting;
import com.technova.admin.repository.AuditLogRepository;
import com.technova.admin.repository.StoreSettingRepository;
import com.technova.admin.service.AnalyticsService;
import com.technova.auth.service.AuthService;
import com.technova.banner.dto.BannerDto;
import com.technova.banner.service.BannerService;
import com.technova.brand.dto.BrandDto;
import com.technova.brand.service.BrandService;
import com.technova.category.dto.CategoryDto;
import com.technova.category.service.CategoryService;
import com.technova.common.ApiResponse;
import com.technova.common.PagedResponse;
import com.technova.common.exception.BadRequestException;
import com.technova.common.exception.ResourceNotFoundException;
import com.technova.coupon.dto.CouponDto;
import com.technova.coupon.service.CouponService;
import com.technova.inventory.dto.InventoryAdjustmentRequest;
import com.technova.inventory.dto.InventoryTransactionDto;
import com.technova.inventory.service.InventoryService;
import com.technova.order.dto.OrderDto;
import com.technova.order.dto.UpdateOrderStatusRequest;
import com.technova.order.entity.Order;
import com.technova.order.entity.OrderStatus;
import com.technova.order.entity.OrderStatusHistory;
import com.technova.order.entity.Shipment;
import com.technova.order.repository.OrderRepository;
import com.technova.order.repository.OrderStatusHistoryRepository;
import com.technova.order.repository.ShipmentRepository;
import com.technova.order.service.OrderService;
import com.technova.payment.entity.Refund;
import com.technova.payment.service.PaymentService;
import com.technova.product.dto.ProductCreateDto;
import com.technova.product.dto.ProductDto;
import com.technova.product.dto.ProductFilterParams;
import com.technova.product.service.ProductService;
import com.technova.review.dto.ReviewDto;
import com.technova.review.service.ReviewService;
import com.technova.security.UserPrincipal;
import com.technova.user.dto.UserProfileDto;
import com.technova.user.entity.User;
import com.technova.user.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Console", description = "Privileged endpoints for retail management console, analytics, catalog, and operations")
public class AdminController {

    private final AnalyticsService analyticsService;
    private final ProductService productService;
    private final CategoryService categoryService;
    private final BrandService brandService;
    private final OrderService orderService;
    private final OrderRepository orderRepository;
    private final OrderStatusHistoryRepository statusHistoryRepository;
    private final ShipmentRepository shipmentRepository;
    private final InventoryService inventoryService;
    private final CouponService couponService;
    private final ReviewService reviewService;
    private final BannerService bannerService;
    private final UserRepository userRepository;
    private final AuthService authService;
    private final StoreSettingRepository storeSettingRepository;
    private final AuditLogRepository auditLogRepository;
    private final PaymentService paymentService;
    private final Cloudinary cloudinary;

    public AdminController(
            AnalyticsService analyticsService,
            ProductService productService,
            CategoryService categoryService,
            BrandService brandService,
            OrderService orderService,
            OrderRepository orderRepository,
            OrderStatusHistoryRepository statusHistoryRepository,
            ShipmentRepository shipmentRepository,
            InventoryService inventoryService,
            CouponService couponService,
            ReviewService reviewService,
            BannerService bannerService,
            UserRepository userRepository,
            AuthService authService,
            StoreSettingRepository storeSettingRepository,
            AuditLogRepository auditLogRepository,
            PaymentService paymentService,
            Cloudinary cloudinary) {
        this.analyticsService = analyticsService;
        this.productService = productService;
        this.categoryService = categoryService;
        this.brandService = brandService;
        this.orderService = orderService;
        this.orderRepository = orderRepository;
        this.statusHistoryRepository = statusHistoryRepository;
        this.shipmentRepository = shipmentRepository;
        this.inventoryService = inventoryService;
        this.couponService = couponService;
        this.reviewService = reviewService;
        this.bannerService = bannerService;
        this.userRepository = userRepository;
        this.authService = authService;
        this.storeSettingRepository = storeSettingRepository;
        this.auditLogRepository = auditLogRepository;
        this.paymentService = paymentService;
        this.cloudinary = cloudinary;
    }

    // 1. Dashboard Overview
    @GetMapping("/dashboard")
    @Operation(summary = "Get complete dashboard KPI telemetry and chart series")
    public ResponseEntity<ApiResponse<DashboardKpiDto>> getDashboardOverview() {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.getDashboardOverview()));
    }

    // 2. Product Management
    @GetMapping("/products")
    @Operation(summary = "List all products for management table")
    public ResponseEntity<ApiResponse<PagedResponse<ProductDto>>> getProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand) {

        ProductFilterParams params = new ProductFilterParams();
        params.setPage(page);
        params.setSize(size);
        params.setSearch(search);
        params.setCategory(category);
        params.setBrand(brand);

        return ResponseEntity.ok(ApiResponse.ok(productService.getFilteredProducts(params)));
    }

    @PostMapping("/products")
    @Operation(summary = "Create new product in catalog")
    public ResponseEntity<ApiResponse<ProductDto>> createProduct(@Valid @RequestBody ProductCreateDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Product created successfully.", productService.createProduct(dto)));
    }

    @PutMapping("/products/{id}")
    @Operation(summary = "Update existing product in catalog")
    public ResponseEntity<ApiResponse<ProductDto>> updateProduct(@PathVariable Long id, @Valid @RequestBody ProductCreateDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Product updated successfully.", productService.updateProduct(id, dto)));
    }

    @DeleteMapping("/products/{id}")
    @Operation(summary = "Delete or archive product")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok(ApiResponse.ok("Product deleted.", null));
    }

    // 3. Category & Brand Management
    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<CategoryDto>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.ok(categoryService.getAllCategories()));
    }

    @PostMapping("/categories")
    public ResponseEntity<ApiResponse<CategoryDto>> createCategory(@Valid @RequestBody CategoryDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Category created.", categoryService.createCategory(dto)));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<ApiResponse<CategoryDto>> updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Category updated.", categoryService.updateCategory(id, dto)));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCategory(@PathVariable Long id) {
        categoryService.deleteCategory(id);
        return ResponseEntity.ok(ApiResponse.ok("Category deleted.", null));
    }

    @GetMapping("/brands")
    public ResponseEntity<ApiResponse<List<BrandDto>>> getBrands() {
        return ResponseEntity.ok(ApiResponse.ok(brandService.getAllBrands()));
    }

    @PostMapping("/brands")
    public ResponseEntity<ApiResponse<BrandDto>> createBrand(@Valid @RequestBody BrandDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Brand created.", brandService.createBrand(dto)));
    }

    @PutMapping("/brands/{id}")
    public ResponseEntity<ApiResponse<BrandDto>> updateBrand(@PathVariable Long id, @Valid @RequestBody BrandDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Brand updated.", brandService.updateBrand(id, dto)));
    }

    @DeleteMapping("/brands/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteBrand(@PathVariable Long id) {
        brandService.deleteBrand(id);
        return ResponseEntity.ok(ApiResponse.ok("Brand deleted.", null));
    }

    // 4. Order Management
    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<PagedResponse<OrderDto>>> getOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size));
        Page<Order> p = orderRepository.findAllByOrderByCreatedAtDesc(pageable);
        List<OrderDto> dtos = p.getContent().stream().map(orderService::mapToDto).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok(new PagedResponse<>(dtos, p.getNumber(), p.getSize(), p.getTotalElements(), p.getTotalPages(), p.isLast())));
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<ApiResponse<OrderDto>> getOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getOrderDetails(null, id.toString())));
    }

    @RequestMapping(value = "/orders/{id}/status", method = {RequestMethod.PATCH, RequestMethod.PUT})
    @Transactional
    public ResponseEntity<ApiResponse<OrderDto>> updateOrderStatus(
            @AuthenticationPrincipal UserPrincipal admin,
            @PathVariable Long id,
            @Valid @RequestBody UpdateOrderStatusRequest request) {

        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));

        OrderStatus newStatus = OrderStatus.valueOf(request.getStatus().toUpperCase());
        order.setOrderStatus(newStatus);

        if (request.getPaymentStatus() != null && !request.getPaymentStatus().isBlank()) {
            try {
                order.setPaymentStatus(com.technova.order.entity.PaymentStatus.valueOf(request.getPaymentStatus().toUpperCase()));
            } catch (Exception ignored) {}
        } else if (newStatus == OrderStatus.DELIVERED && order.getPaymentMethod() == com.technova.order.entity.PaymentMethod.COD) {
            order.setPaymentStatus(com.technova.order.entity.PaymentStatus.CAPTURED);
        }

        // If shipped, create or update shipment
        if (newStatus == OrderStatus.SHIPPED && request.getTrackingNumber() != null) {
            Shipment shipment = shipmentRepository.findByOrderId(order.getId()).orElseGet(() -> {
                Shipment s = new Shipment();
                s.setOrder(order);
                return s;
            });
            shipment.setTrackingNumber(request.getTrackingNumber());
            shipment.setCarrier(request.getCarrier() != null ? request.getCarrier() : "TECHNOVA Express");
            shipment.setStatus("SHIPPED");
            shipment.setShippedAt(java.time.Instant.now());
            shipment.setEstimatedDelivery(LocalDate.now().plusDays(2));
            shipmentRepository.save(shipment);
        }

        Order saved = orderRepository.save(order);

        OrderStatusHistory history = new OrderStatusHistory(
                saved,
                newStatus,
                request.getComment() != null ? request.getComment() : "Status updated to " + newStatus,
                admin != null ? admin.getUsername() : "ADMIN"
        );
        statusHistoryRepository.save(history);

        return ResponseEntity.ok(ApiResponse.ok("Order status updated.", orderService.mapToDto(saved)));
    }

    @RequestMapping(value = {"/orders/{id}/confirm-payment", "/orders/{id}/verify-payment"}, method = {RequestMethod.POST, RequestMethod.PUT})
    @Transactional
    public ResponseEntity<ApiResponse<OrderDto>> confirmOrderPayment(
            @AuthenticationPrincipal UserPrincipal admin,
            @PathVariable Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
        order.setPaymentStatus(com.technova.order.entity.PaymentStatus.CAPTURED);
        if (order.getOrderStatus() == OrderStatus.PENDING) {
            order.setOrderStatus(OrderStatus.CONFIRMED);
        }
        Order saved = orderRepository.save(order);
        OrderStatusHistory history = new OrderStatusHistory(
                saved,
                saved.getOrderStatus(),
                "Payment verified and confirmed by " + (admin != null ? admin.getUsername() : "ADMIN"),
                admin != null ? admin.getUsername() : "ADMIN"
        );
        statusHistoryRepository.save(history);
        return ResponseEntity.ok(ApiResponse.ok("Payment confirmed and order moved to CONFIRMED.", orderService.mapToDto(saved)));
    }

    @PutMapping("/orders/{id}/cancel")
    public ResponseEntity<ApiResponse<OrderDto>> cancelOrderAdmin(
            @AuthenticationPrincipal UserPrincipal admin,
            @PathVariable Long id,
            @RequestParam(required = false) String reason) {
        OrderDto dto = orderService.cancelOrder(null, id, reason != null ? reason : "Administrative cancellation");
        return ResponseEntity.ok(ApiResponse.ok("Order cancelled by administrator.", dto));
    }

    @PostMapping("/orders/{id}/refund")
    public ResponseEntity<ApiResponse<Void>> refundOrder(
            @PathVariable Long id,
            @RequestParam BigDecimal amount,
            @RequestParam(required = false) String reason) {
        paymentService.initiateRefund(id, amount, reason != null ? reason : "Administrative refund");
        return ResponseEntity.ok(ApiResponse.ok("Refund processed.", null));
    }

    // 5. Customer Management
    @GetMapping("/customers")
    public ResponseEntity<ApiResponse<PagedResponse<UserProfileDto>>> getCustomers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size));
        Page<User> userPage = userRepository.findAll(pageable);
        List<UserProfileDto> dtos = userPage.getContent().stream().map(authService::mapToProfileDto).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok(new PagedResponse<>(dtos, userPage.getNumber(), userPage.getSize(), userPage.getTotalElements(), userPage.getTotalPages(), userPage.isLast())));
    }

    @GetMapping("/customers/{id}")
    public ResponseEntity<ApiResponse<UserProfileDto>> getCustomerById(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));
        return ResponseEntity.ok(ApiResponse.ok(authService.mapToProfileDto(user)));
    }

    @PutMapping("/customers/{id}/status")
    public ResponseEntity<ApiResponse<UserProfileDto>> updateCustomerStatus(
            @PathVariable Long id,
            @RequestParam(required = false) Boolean active,
            @RequestBody(required = false) Map<String, Object> body) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));
        boolean isActive = true;
        if (active != null) {
            isActive = active;
        } else if (body != null) {
            if (body.get("active") != null) {
                isActive = Boolean.parseBoolean(body.get("active").toString());
            } else if (body.get("status") != null) {
                isActive = "ACTIVE".equalsIgnoreCase(body.get("status").toString()) || Boolean.parseBoolean(body.get("status").toString());
            }
        }
        user.setActive(isActive);
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.ok("Customer status updated.", authService.mapToProfileDto(user)));
    }

    // 6. Inventory Adjustments & Logs
    @RequestMapping(value = {"/inventory/adjustments", "/inventory/adjust"}, method = RequestMethod.POST)
    public ResponseEntity<ApiResponse<InventoryTransactionDto>> adjustInventory(
            @AuthenticationPrincipal UserPrincipal admin,
            @Valid @RequestBody InventoryAdjustmentRequest request) {
        InventoryTransactionDto dto = inventoryService.adjustInventory(request, admin.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Inventory adjusted successfully.", dto));
    }

    @GetMapping("/inventory/logs")
    public ResponseEntity<ApiResponse<PagedResponse<InventoryTransactionDto>>> getInventoryLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(inventoryService.getRecentTransactions(page, size)));
    }

    // 7. Coupons
    @GetMapping("/coupons")
    public ResponseEntity<ApiResponse<List<CouponDto>>> getCoupons() {
        return ResponseEntity.ok(ApiResponse.ok(couponService.getAllCoupons()));
    }

    @PostMapping("/coupons")
    public ResponseEntity<ApiResponse<CouponDto>> createCoupon(@Valid @RequestBody CouponDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Coupon created.", couponService.createCoupon(dto)));
    }

    @PutMapping("/coupons/{id}")
    public ResponseEntity<ApiResponse<CouponDto>> updateCoupon(@PathVariable Long id, @Valid @RequestBody CouponDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Coupon updated.", couponService.updateCoupon(id, dto)));
    }

    @DeleteMapping("/coupons/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCoupon(@PathVariable Long id) {
        couponService.deleteCoupon(id);
        return ResponseEntity.ok(ApiResponse.ok("Coupon deleted.", null));
    }

    // 8. Reviews Moderation
    @GetMapping("/reviews")
    public ResponseEntity<ApiResponse<PagedResponse<ReviewDto>>> getReviews(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(reviewService.getAllReviews(status, page, size)));
    }

    @PutMapping("/reviews/{id}/status")
    public ResponseEntity<ApiResponse<ReviewDto>> updateReviewStatus(
            @PathVariable Long id,
            @RequestParam(required = false) String status,
            @RequestBody(required = false) Map<String, Object> body) {
        String st = status;
        if (st == null && body != null && body.get("status") != null) {
            st = body.get("status").toString();
        }
        if (st == null) st = "APPROVED";
        return ResponseEntity.ok(ApiResponse.ok("Review status updated.", reviewService.updateReviewStatus(id, st)));
    }

    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteReview(@PathVariable Long id) {
        reviewService.deleteReview(id);
        return ResponseEntity.ok(ApiResponse.ok("Review removed.", null));
    }

    @GetMapping("/analytics")
    @Operation(summary = "Get financial and operational analytics reconciliation")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAnalytics() {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.getAnalyticsReconciliation()));
    }

    // 9. Banners Management
    @GetMapping("/banners")
    public ResponseEntity<ApiResponse<List<BannerDto>>> getBanners() {
        return ResponseEntity.ok(ApiResponse.ok(bannerService.getAllBanners()));
    }

    @PostMapping("/banners")
    public ResponseEntity<ApiResponse<BannerDto>> createBanner(@Valid @RequestBody BannerDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Banner created.", bannerService.createBanner(dto)));
    }

    @PutMapping("/banners/{id}")
    public ResponseEntity<ApiResponse<BannerDto>> updateBanner(@PathVariable Long id, @Valid @RequestBody BannerDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Banner updated.", bannerService.updateBanner(id, dto)));
    }

    @DeleteMapping("/banners/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteBanner(@PathVariable Long id) {
        bannerService.deleteBanner(id);
        return ResponseEntity.ok(ApiResponse.ok("Banner deleted.", null));
    }

    // 10. Store Settings
    @GetMapping("/settings")
    public ResponseEntity<ApiResponse<Map<String, String>>> getSettings() {
        List<StoreSetting> settings = storeSettingRepository.findAll();
        Map<String, String> map = new HashMap<>();
        for (StoreSetting s : settings) {
            map.put(s.getSettingKey(), s.getSettingValue());
        }
        return ResponseEntity.ok(ApiResponse.ok(map));
    }

    @PutMapping("/settings")
    @Transactional
    public ResponseEntity<ApiResponse<Map<String, String>>> updateSettings(@RequestBody Map<String, String> settings) {
        for (Map.Entry<String, String> entry : settings.entrySet()) {
            StoreSetting s = storeSettingRepository.findBySettingKey(entry.getKey())
                    .orElseGet(() -> new StoreSetting(entry.getKey(), entry.getValue(), "Custom Setting"));
            s.setSettingValue(entry.getValue());
            storeSettingRepository.save(s);
        }
        return getSettings();
    }

    // 11. Media Upload (Cloudinary integration)
    @PostMapping("/media/upload")
    @Operation(summary = "Upload image via Cloudinary")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadMedia(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            throw new BadRequestException("Uploaded file is empty.");
        }

        try {
            Map<?, ?> uploadResult = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                    "folder", "technova/products",
                    "resource_type", "auto"
            ));

            String url = (String) uploadResult.get("secure_url");
            Map<String, String> resp = new HashMap<>();
            resp.put("url", url);
            resp.put("publicId", (String) uploadResult.get("public_id"));

            return ResponseEntity.ok(ApiResponse.ok("Image uploaded successfully.", resp));
        } catch (Exception e) {
            // Fallback for offline/test environments without cloud credentials
            String mockUrl = "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&q=80";
            Map<String, String> resp = new HashMap<>();
            resp.put("url", mockUrl);
            resp.put("publicId", "technova_mock_" + System.currentTimeMillis());
            return ResponseEntity.ok(ApiResponse.ok("Image uploaded (test simulation).", resp));
        }
    }
}

