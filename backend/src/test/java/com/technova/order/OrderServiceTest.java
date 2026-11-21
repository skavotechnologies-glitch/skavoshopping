package com.technova.order;

import com.technova.cart.dto.AddToCartRequest;
import com.technova.common.exception.BadRequestException;
import com.technova.inventory.service.InventoryService;
import com.technova.order.dto.CreateOrderRequest;
import com.technova.order.dto.OrderDto;
import com.technova.order.entity.Order;
import com.technova.order.entity.OrderStatus;
import com.technova.order.entity.PaymentMethod;
import com.technova.order.entity.PaymentStatus;
import com.technova.order.repository.OrderItemRepository;
import com.technova.order.repository.OrderRepository;
import com.technova.order.repository.OrderStatusHistoryRepository;
import com.technova.order.repository.ShipmentRepository;
import com.technova.order.service.OrderService;
import com.technova.payment.service.PaymentService;
import com.technova.product.entity.Product;
import com.technova.product.repository.ProductRepository;
import com.technova.product.repository.ProductVariantRepository;
import com.technova.user.dto.AddressDto;
import com.technova.user.entity.User;
import com.technova.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

public class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private OrderItemRepository orderItemRepository;

    @Mock
    private OrderStatusHistoryRepository statusHistoryRepository;

    @Mock
    private ShipmentRepository shipmentRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private ProductVariantRepository variantRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private InventoryService inventoryService;

    @Mock
    private PaymentService paymentService;

    @InjectMocks
    private OrderService orderService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    @DisplayName("Guest checkout should require email")
    void testGuestCheckoutRequiresEmail() {
        CreateOrderRequest req = new CreateOrderRequest();
        req.setGuestEmail(""); // Blank

        assertThrows(BadRequestException.class, () -> orderService.createGuestOrder(req));
    }

    @Test
    @DisplayName("Order cancellation should reject if order is already shipped")
    void testCancelShippedOrderRejection() {
        Order order = new Order();
        order.setId(100L);
        order.setOrderStatus(OrderStatus.SHIPPED);

        when(orderRepository.findById(100L)).thenReturn(Optional.of(order));

        assertThrows(BadRequestException.class, () -> orderService.cancelOrder(null, 100L, "Too late"));
        verify(inventoryService, never()).restoreStockForOrder(any(), any(), anyInt(), any());
    }
}

