package com.technova.review.controller;

import com.technova.common.ApiResponse;
import com.technova.review.dto.CreateReviewRequest;
import com.technova.review.dto.ReviewDto;
import com.technova.review.service.ReviewService;
import com.technova.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reviews")
@Tag(name = "Reviews", description = "Endpoints for customer product ratings, reviews, and verified feedback")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping
    @Operation(summary = "List approved reviews by product parameter or recent reviews")
    public ResponseEntity<ApiResponse<List<ReviewDto>>> getReviews(@RequestParam(required = false) Long productId) {
        if (productId != null) {
            return ResponseEntity.ok(ApiResponse.ok(reviewService.getApprovedProductReviews(productId)));
        }
        return ResponseEntity.ok(ApiResponse.ok(reviewService.getRecentApprovedReviews()));
    }

    @GetMapping("/product/{productId}")
    @Operation(summary = "List approved reviews for product")
    public ResponseEntity<ApiResponse<List<ReviewDto>>> getProductReviews(@PathVariable Long productId) {
        return ResponseEntity.ok(ApiResponse.ok(reviewService.getApprovedProductReviews(productId)));
    }

    @PostMapping
    @Operation(summary = "Submit new product review")
    public ResponseEntity<ApiResponse<ReviewDto>> createReview(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateReviewRequest request) {
        Long userId = principal != null ? principal.getId() : null;
        ReviewDto dto = reviewService.createReview(userId, request);
        return ResponseEntity.ok(ApiResponse.ok("Review submitted successfully.", dto));
    }
}

