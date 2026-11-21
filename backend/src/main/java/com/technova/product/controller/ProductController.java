package com.technova.product.controller;

import com.technova.common.ApiResponse;
import com.technova.common.PagedResponse;
import com.technova.product.dto.ProductDto;
import com.technova.product.dto.ProductFilterParams;
import com.technova.product.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/products")
@Tag(name = "Products", description = "Public endpoints for catalog browsing, multi-facet filtering, and product details")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    @Operation(summary = "Search and filter gadget catalog with pagination")
    public ResponseEntity<ApiResponse<PagedResponse<ProductDto>>> getProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "featured") String sort,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Double rating,
            @RequestParam(required = false) Boolean inStock) {

        ProductFilterParams params = new ProductFilterParams();
        params.setPage(page);
        params.setSize(size);
        params.setSort(sort);
        params.setSearch(search);
        params.setCategory(category);
        params.setBrand(brand);
        params.setMinPrice(minPrice);
        params.setMaxPrice(maxPrice);
        params.setRating(rating);
        params.setInStock(inStock);

        PagedResponse<ProductDto> result = productService.getFilteredProducts(params);
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @GetMapping("/featured")
    @Operation(summary = "Get featured flagship products")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getFeaturedProducts(@RequestParam(defaultValue = "8") int limit) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getFeaturedProducts(limit)));
    }

    @GetMapping("/best-sellers")
    @Operation(summary = "Get best selling gadgets")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getBestSellers(@RequestParam(defaultValue = "8") int limit) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getBestSellers(limit)));
    }

    @GetMapping("/new-arrivals")
    @Operation(summary = "Get latest tech arrivals")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getNewArrivals(@RequestParam(defaultValue = "8") int limit) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getNewArrivals(limit)));
    }

    @GetMapping("/trending")
    @Operation(summary = "Get trending gadgets and popular hardware")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getTrending(@RequestParam(defaultValue = "8") int limit) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getTrendingProducts(limit)));
    }

    @GetMapping("/deals")
    @Operation(summary = "Get special promotional deals and discounts")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getSpecialDeals(@RequestParam(defaultValue = "8") int limit) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getSpecialDeals(limit)));
    }

    @GetMapping("/{idOrSlug}")
    @Operation(summary = "Get full product details by slug or numeric ID")
    public ResponseEntity<ApiResponse<ProductDto>> getProduct(@PathVariable String idOrSlug) {
        try {
            Long id = Long.parseLong(idOrSlug);
            return ResponseEntity.ok(ApiResponse.ok(productService.getProductById(id)));
        } catch (NumberFormatException e) {
            return ResponseEntity.ok(ApiResponse.ok(productService.getProductBySlug(idOrSlug)));
        }
    }
}

