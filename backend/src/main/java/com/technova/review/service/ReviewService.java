package com.technova.review.service;

import com.technova.common.PagedResponse;
import com.technova.common.exception.ResourceNotFoundException;
import com.technova.order.repository.OrderRepository;
import com.technova.product.entity.Product;
import com.technova.product.repository.ProductRepository;
import com.technova.review.dto.CreateReviewRequest;
import com.technova.review.dto.ReviewDto;
import com.technova.review.entity.Review;
import com.technova.review.entity.ReviewStatus;
import com.technova.review.repository.ReviewRepository;
import com.technova.user.entity.User;
import com.technova.user.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            OrderRepository orderRepository) {
        this.reviewRepository = reviewRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional
    public ReviewDto createReview(Long userId, CreateReviewRequest request) {
        User user = null;
        if (userId != null) {
            user = userRepository.findById(userId).orElse(null);
        }

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.getProductId()));

        Review review = new Review();
        review.setUser(user);
        String resolvedAuthor = user != null
                ? user.getFullName()
                : (request.getReviewerName() != null && !request.getReviewerName().isBlank()
                    ? request.getReviewerName().trim()
                    : "Atelier Guest");
        review.setReviewerName(resolvedAuthor);
        review.setProduct(product);
        review.setRating(request.getRating());
        review.setTitle(request.getTitle());
        review.setComment(request.getComment().trim());
        review.setStatus(ReviewStatus.APPROVED);
        review.setVerifiedPurchase(user != null);

        Review saved = reviewRepository.save(review);
        updateProductRatingAggregate(product.getId());

        return mapToDto(saved);
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> getApprovedProductReviews(Long productId) {
        return reviewRepository.findByProductIdAndStatusOrderByCreatedAtDesc(productId, ReviewStatus.APPROVED)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> getRecentApprovedReviews() {
        return reviewRepository.findTop12ByStatusOrderByCreatedAtDesc(ReviewStatus.APPROVED)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional
    public void updateProductRatingAggregate(Long productId) {
        Product product = productRepository.findById(productId).orElse(null);
        if (product != null) {
            Double avg = reviewRepository.calculateAverageRating(productId);
            int count = reviewRepository.countApprovedReviews(productId);
            product.setAverageRating(avg != null ? BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO);
            product.setTotalReviews(count);
            productRepository.save(product);
        }
    }

    @Transactional(readOnly = true)
    public PagedResponse<ReviewDto> getAllReviews(String status, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size));
        Page<Review> reviewPage;
        if (status != null && !status.isBlank()) {
            reviewPage = reviewRepository.findByStatusOrderByCreatedAtDesc(ReviewStatus.valueOf(status.toUpperCase()), pageable);
        } else {
            reviewPage = reviewRepository.findAllByOrderByCreatedAtDesc(pageable);
        }

        List<ReviewDto> dtos = reviewPage.getContent().stream().map(this::mapToDto).collect(Collectors.toList());
        return new PagedResponse<>(dtos, reviewPage.getNumber(), reviewPage.getSize(), reviewPage.getTotalElements(), reviewPage.getTotalPages(), reviewPage.isLast());
    }

    @Transactional
    public ReviewDto updateReviewStatus(Long id, String status) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + id));

        review.setStatus(ReviewStatus.valueOf(status.toUpperCase()));
        Review saved = reviewRepository.save(review);
        updateProductRatingAggregate(review.getProduct().getId());
        return mapToDto(saved);
    }

    @Transactional
    public void deleteReview(Long id) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + id));
        Long productId = review.getProduct().getId();
        reviewRepository.delete(review);
        updateProductRatingAggregate(productId);
    }

    public ReviewDto mapToDto(Review r) {
        ReviewDto dto = new ReviewDto();
        dto.setId(r.getId());
        dto.setProductId(r.getProduct().getId());
        dto.setProductName(r.getProduct().getName());
        if (r.getUser() != null) {
            dto.setUserId(r.getUser().getId());
            dto.setAuthorName(r.getUser().getFullName());
        } else {
            dto.setAuthorName(r.getReviewerName() != null ? r.getReviewerName() : "Atelier Client");
        }
        dto.setRating(r.getRating());
        dto.setTitle(r.getTitle());
        dto.setComment(r.getComment());
        dto.setVerifiedPurchase(r.isVerifiedPurchase());
        dto.setStatus(r.getStatus().name());
        dto.setCreatedAt(r.getCreatedAt());
        return dto;
    }
}

