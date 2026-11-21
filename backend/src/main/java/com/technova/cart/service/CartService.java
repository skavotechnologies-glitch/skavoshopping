package com.technova.cart.service;

import com.technova.cart.dto.*;
import com.technova.cart.entity.Cart;
import com.technova.cart.entity.CartItem;
import com.technova.cart.repository.CartItemRepository;
import com.technova.cart.repository.CartRepository;
import com.technova.common.exception.BadRequestException;
import com.technova.common.exception.ResourceNotFoundException;
import com.technova.coupon.entity.Coupon;
import com.technova.coupon.entity.CouponType;
import com.technova.coupon.repository.CouponRepository;
import com.technova.product.entity.Product;
import com.technova.product.entity.ProductVariant;
import com.technova.product.repository.ProductRepository;
import com.technova.product.repository.ProductVariantRepository;
import com.technova.user.entity.User;
import com.technova.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Optional;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final UserRepository userRepository;
    private final CouponRepository couponRepository;

    private static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("2999.00");
    private static final BigDecimal STANDARD_SHIPPING_FEE = new BigDecimal("149.00");
    private static final BigDecimal TAX_RATE = new BigDecimal("0.18"); // 18% GST

    public CartService(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            UserRepository userRepository,
            CouponRepository couponRepository) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.userRepository = userRepository;
        this.couponRepository = couponRepository;
    }

    @Transactional
    public Cart getOrCreateUserCart(Long userId) {
        return cartRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
                    return cartRepository.save(new Cart(user));
                });
    }

    @Transactional(readOnly = true)
    public CartDto getCustomerCart(Long userId, String couponCode) {
        Cart cart = getOrCreateUserCart(userId);
        return calculateCartDto(cart, couponCode);
    }

    @Transactional
    public CartDto addItemToCart(Long userId, AddToCartRequest request) {
        Cart cart = getOrCreateUserCart(userId);

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + request.getProductId()));

        if (!product.isActive()) {
            throw new BadRequestException("Product is no longer available.");
        }

        ProductVariant variant = null;
        if (request.getVariantId() != null) {
            variant = variantRepository.findById(request.getVariantId())
                    .orElseThrow(() -> new ResourceNotFoundException("Variant not found: " + request.getVariantId()));
        }

        int available = variant != null ? variant.getStockQuantity() : product.getAvailableStock();
        if (available < request.getQuantity()) {
            throw new BadRequestException("Requested quantity exceeds available inventory (" + available + " units available).");
        }

        BigDecimal unitPrice = product.getSellingPrice();
        if (variant != null && variant.getAdditionalPrice() != null) {
            unitPrice = unitPrice.add(variant.getAdditionalPrice());
        }

        Optional<CartItem> existingItemOpt = variant != null
                ? cartItemRepository.findByCartIdAndProductIdAndVariantId(cart.getId(), product.getId(), variant.getId())
                : cartItemRepository.findByCartIdAndProductIdAndVariantIsNull(cart.getId(), product.getId());

        if (existingItemOpt.isPresent()) {
            CartItem item = existingItemOpt.get();
            int newQuantity = item.getQuantity() + request.getQuantity();
            if (newQuantity > available) {
                throw new BadRequestException("Cannot add more. Reached maximum available stock of " + available + " units.");
            }
            item.setQuantity(newQuantity);
            item.setUnitPrice(unitPrice);
            cartItemRepository.save(item);
        } else {
            CartItem newItem = new CartItem(cart, product, variant, request.getQuantity(), unitPrice);
            cart.getItems().add(newItem);
            cartItemRepository.save(newItem);
        }

        return calculateCartDto(cart, null);
    }

    @Transactional
    public CartDto updateCartItem(Long userId, Long itemId, int quantity) {
        Cart cart = getOrCreateUserCart(userId);
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found: " + itemId));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new BadRequestException("Unauthorized access to cart item.");
        }

        if (quantity <= 0) {
            cart.getItems().remove(item);
            cartItemRepository.delete(item);
        } else {
            int available = item.getVariant() != null
                    ? item.getVariant().getStockQuantity()
                    : item.getProduct().getAvailableStock();

            if (quantity > available) {
                throw new BadRequestException("Cannot set quantity to " + quantity + ". Only " + available + " items available in stock.");
            }

            item.setQuantity(quantity);
            cartItemRepository.save(item);
        }

        return calculateCartDto(cart, null);
    }

    @Transactional
    public CartDto removeCartItem(Long userId, Long itemId) {
        return updateCartItem(userId, itemId, 0);
    }

    @Transactional
    public void clearCart(Long userId) {
        Cart cart = getOrCreateUserCart(userId);
        cart.getItems().clear();
        cartRepository.save(cart);
    }

    @Transactional
    public CartDto mergeGuestCart(Long userId, MergeCartRequest request) {
        if (request.getItems() != null) {
            for (AddToCartRequest item : request.getItems()) {
                try {
                    addItemToCart(userId, item);
                } catch (Exception ignored) {
                    // Skip if out of stock during merge
                }
            }
        }
        return getCustomerCart(userId, null);
    }

    public CartDto calculateCartDto(Cart cart, String couponCode) {
        CartDto dto = new CartDto();
        dto.setId(cart.getId());

        BigDecimal subtotal = BigDecimal.ZERO;
        int totalQuantity = 0;

        for (CartItem item : cart.getItems()) {
            Product p = item.getProduct();
            // Re-fetch latest price from database
            BigDecimal currentPrice = p.getSellingPrice();
            if (item.getVariant() != null && item.getVariant().getAdditionalPrice() != null) {
                currentPrice = currentPrice.add(item.getVariant().getAdditionalPrice());
            }

            int available = item.getVariant() != null ? item.getVariant().getStockQuantity() : p.getAvailableStock();

            CartItemDto itemDto = new CartItemDto();
            itemDto.setId(item.getId());
            itemDto.setProductId(p.getId());
            itemDto.setProductName(p.getName());
            itemDto.setProductSlug(p.getSlug());
            itemDto.setProductSku(p.getSku());
            itemDto.setProductImage(p.getImages() != null && !p.getImages().isEmpty()
                    ? p.getImages().get(0).getImageUrl() : "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80");

            if (item.getVariant() != null) {
                itemDto.setVariantId(item.getVariant().getId());
                StringBuilder vDesc = new StringBuilder();
                if (item.getVariant().getColor() != null) vDesc.append(item.getVariant().getColor()).append(" ");
                if (item.getVariant().getStorage() != null) vDesc.append(item.getVariant().getStorage());
                itemDto.setVariantDetails(vDesc.toString().trim());
            }

            itemDto.setQuantity(item.getQuantity());
            itemDto.setUnitPrice(currentPrice);
            itemDto.setTotalPrice(currentPrice.multiply(BigDecimal.valueOf(item.getQuantity())));
            itemDto.setAvailableStock(available);

            dto.getItems().add(itemDto);

            subtotal = subtotal.add(itemDto.getTotalPrice());
            totalQuantity += item.getQuantity();
        }

        dto.setSubtotal(subtotal);
        dto.setTotalItems(totalQuantity);

        // Calculate coupon discount if provided
        BigDecimal discount = BigDecimal.ZERO;
        if (couponCode != null && !couponCode.isBlank()) {
            Optional<Coupon> couponOpt = couponRepository.findByCodeIgnoreCase(couponCode.trim());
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
                    dto.setAppliedCouponCode(coupon.getCode());
                }
            }
        }
        dto.setDiscountAmount(discount);

        // Shipping fee calculation
        BigDecimal shipping = BigDecimal.ZERO;
        if (subtotal.compareTo(BigDecimal.ZERO) > 0 && subtotal.compareTo(FREE_SHIPPING_THRESHOLD) < 0) {
            shipping = STANDARD_SHIPPING_FEE;
        }
        dto.setShippingFee(shipping);

        // Taxes calculation (GST 18%)
        BigDecimal taxableAmount = subtotal.subtract(discount).max(BigDecimal.ZERO);
        BigDecimal tax = taxableAmount.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        dto.setTaxAmount(tax);

        // Final total calculation
        BigDecimal finalTotal = taxableAmount.add(shipping).add(tax).setScale(2, RoundingMode.HALF_UP);
        dto.setFinalTotal(finalTotal);

        return dto;
    }
}

