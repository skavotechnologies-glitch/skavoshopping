package com.technova.product.dto;

import com.technova.brand.dto.BrandDto;
import com.technova.category.dto.CategoryDto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public class ProductDto {
    private Long id;
    private String name;
    private String slug;
    private String sku;
    private CategoryDto category;
    private BrandDto brand;
    private String shortDescription;
    private String description;
    private BigDecimal originalPrice;
    private BigDecimal sellingPrice;
    private int discountPercentage;
    private int stockQuantity;
    private int availableStock;
    private boolean inStock;
    private boolean active;
    private boolean featured;
    private boolean bestSeller;
    private boolean newArrival;
    private BigDecimal averageRating;
    private int totalReviews;
    private String warrantyInfo;
    private String returnPolicy;
    private String primaryImage;
    private List<ProductImageDto> images = new ArrayList<>();
    private List<ProductSpecDto> specifications = new ArrayList<>();
    private List<ProductVariantDto> variants = new ArrayList<>();
    private Instant createdAt;
    private Instant updatedAt;

    public ProductDto() {}

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public CategoryDto getCategory() {
        return category;
    }

    public void setCategory(CategoryDto category) {
        this.category = category;
    }

    public BrandDto getBrand() {
        return brand;
    }

    public void setBrand(BrandDto brand) {
        this.brand = brand;
    }

    public String getShortDescription() {
        return shortDescription;
    }

    public void setShortDescription(String shortDescription) {
        this.shortDescription = shortDescription;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getOriginalPrice() {
        return originalPrice;
    }

    public void setOriginalPrice(BigDecimal originalPrice) {
        this.originalPrice = originalPrice;
    }

    public BigDecimal getSellingPrice() {
        return sellingPrice;
    }

    public void setSellingPrice(BigDecimal sellingPrice) {
        this.sellingPrice = sellingPrice;
    }

    public int getDiscountPercentage() {
        return discountPercentage;
    }

    public void setDiscountPercentage(int discountPercentage) {
        this.discountPercentage = discountPercentage;
    }

    public int getStockQuantity() {
        return stockQuantity;
    }

    public void setStockQuantity(int stockQuantity) {
        this.stockQuantity = stockQuantity;
    }

    public int getAvailableStock() {
        return availableStock;
    }

    public void setAvailableStock(int availableStock) {
        this.availableStock = availableStock;
    }

    public boolean isInStock() {
        return inStock;
    }

    public void setInStock(boolean inStock) {
        this.inStock = inStock;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public boolean isFeatured() {
        return featured;
    }

    public void setFeatured(boolean featured) {
        this.featured = featured;
    }

    public boolean isBestSeller() {
        return bestSeller;
    }

    public void setBestSeller(boolean bestSeller) {
        this.bestSeller = bestSeller;
    }

    public boolean isNewArrival() {
        return newArrival;
    }

    public void setNewArrival(boolean newArrival) {
        this.newArrival = newArrival;
    }

    public BigDecimal getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(BigDecimal averageRating) {
        this.averageRating = averageRating;
    }

    public int getTotalReviews() {
        return totalReviews;
    }

    public void setTotalReviews(int totalReviews) {
        this.totalReviews = totalReviews;
    }

    public String getWarrantyInfo() {
        return warrantyInfo;
    }

    public void setWarrantyInfo(String warrantyInfo) {
        this.warrantyInfo = warrantyInfo;
    }

    public String getReturnPolicy() {
        return returnPolicy;
    }

    public void setReturnPolicy(String returnPolicy) {
        this.returnPolicy = returnPolicy;
    }

    public String getPrimaryImage() {
        return primaryImage;
    }

    public void setPrimaryImage(String primaryImage) {
        this.primaryImage = primaryImage;
    }

    public List<ProductImageDto> getImages() {
        return images;
    }

    public void setImages(List<ProductImageDto> images) {
        this.images = images;
    }

    public List<ProductSpecDto> getSpecifications() {
        return specifications;
    }

    public void setSpecifications(List<ProductSpecDto> specifications) {
        this.specifications = specifications;
    }

    public List<ProductVariantDto> getVariants() {
        return variants;
    }

    public void setVariants(List<ProductVariantDto> variants) {
        this.variants = variants;
    }

    public String getTitle() {
        return name;
    }

    public String getThumbnail() {
        if (primaryImage != null && !primaryImage.isBlank()) {
            return primaryImage;
        }
        if (images != null && !images.isEmpty() && images.get(0).getImageUrl() != null) {
            return images.get(0).getImageUrl();
        }
        return null;
    }

    public Double getRating() {
        return averageRating != null ? averageRating.doubleValue() : 4.8;
    }

    public Integer getReviewCount() {
        return totalReviews;
    }

    public String getStockStatus() {
        if (stockQuantity <= 0) return "OUT_OF_STOCK";
        if (stockQuantity <= 5) return "LOW_STOCK";
        return "IN_STOCK";
    }

    public Boolean getIsFeatured() {
        return featured;
    }

    public Boolean getIsBestSeller() {
        return bestSeller;
    }

    public Boolean getIsNewArrival() {
        return newArrival;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}

