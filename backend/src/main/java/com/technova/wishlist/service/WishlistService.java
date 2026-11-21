package com.technova.wishlist.service;

import com.technova.common.exception.ResourceNotFoundException;
import com.technova.product.dto.ProductDto;
import com.technova.product.entity.Product;
import com.technova.product.repository.ProductRepository;
import com.technova.product.service.ProductService;
import com.technova.user.entity.User;
import com.technova.user.repository.UserRepository;
import com.technova.wishlist.dto.WishlistDto;
import com.technova.wishlist.entity.Wishlist;
import com.technova.wishlist.entity.WishlistItem;
import com.technova.wishlist.repository.WishlistItemRepository;
import com.technova.wishlist.repository.WishlistRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final WishlistItemRepository wishlistItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    public WishlistService(
            WishlistRepository wishlistRepository,
            WishlistItemRepository wishlistItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            ProductService productService) {
        this.wishlistRepository = wishlistRepository;
        this.wishlistItemRepository = wishlistItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.productService = productService;
    }

    @Transactional
    public Wishlist getOrCreateWishlist(Long userId) {
        return wishlistRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
                    return wishlistRepository.save(new Wishlist(user));
                });
    }

    @Transactional(readOnly = true)
    public WishlistDto getCustomerWishlist(Long userId) {
        Wishlist wishlist = getOrCreateWishlist(userId);
        WishlistDto dto = new WishlistDto();
        dto.setId(wishlist.getId());

        List<ProductDto> products = wishlist.getItems().stream()
                .map(item -> productService.mapToDto(item.getProduct()))
                .collect(Collectors.toList());

        dto.setItems(products);
        dto.setTotalItems(products.size());
        return dto;
    }

    @Transactional
    public WishlistDto toggleWishlistItem(Long userId, Long productId) {
        Wishlist wishlist = getOrCreateWishlist(userId);
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + productId));

        wishlistItemRepository.findByWishlistIdAndProductId(wishlist.getId(), product.getId())
                .ifPresentOrElse(
                        item -> {
                            wishlist.getItems().remove(item);
                            wishlistItemRepository.delete(item);
                        },
                        () -> {
                            WishlistItem newItem = new WishlistItem(wishlist, product);
                            wishlist.getItems().add(newItem);
                            wishlistItemRepository.save(newItem);
                        }
                );

        return getCustomerWishlist(userId);
    }

    @Transactional
    public WishlistDto removeItem(Long userId, Long productId) {
        Wishlist wishlist = getOrCreateWishlist(userId);
        wishlistItemRepository.findByWishlistIdAndProductId(wishlist.getId(), productId)
                .ifPresent(item -> {
                    wishlist.getItems().remove(item);
                    wishlistItemRepository.delete(item);
                });
        return getCustomerWishlist(userId);
    }
}

