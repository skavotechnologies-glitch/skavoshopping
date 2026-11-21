package com.technova.product.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductCreateDto {

    private String name;
    private String slug;

    @NotBlank(message = "SKU is required")
    private String sku;

    private Long categoryId;
    private Long brandId;

    private String shortDescription;
    private String description;

    private BigDecimal originalPrice;

    @NotNull(message = "Selling price is required")
    @DecimalMin(value = "0.01", message = "Selling price must be greater than zero")
    private BigDecimal sellingPrice;

    @Min(value = 0, message = "Discount cannot be negative")
    private int discountPercentage;

    @Min(value = 0, message = "Stock quantity cannot be negative")
    private int stockQuantity = 10;

    private boolean active = true;
    private boolean featured = false;
    private boolean bestSeller = false;
    private boolean newArrival = false;
    private String warrantyInfo = "1 Year Manufacturer Warranty";
    private String returnPolicy = "30-Day Hassle-Free Returns";

    private List<ProductImageDto> images = new ArrayList<>();
    private List<ProductSpecDto> specifications = new ArrayList<>();
    private List<ProductVariantDto> variants = new ArrayList<>();

    public ProductCreateDto() {}

    public String getName() {
        return (name != null && !name.isBlank()) ? name : (sku != null ? "Product-" + sku : "Product");
    }

    public void setName(String name) {
        if (name != null && !name.isBlank()) {
            this.name = name.trim();
        }
    }

    public String getTitle() {
        return getName();
    }

    public void setTitle(String title) {
        if (this.name == null || this.name.isBlank()) {
            this.name = title != null ? title.trim() : null;
        }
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

    public Long getCategoryId() {
        return categoryId != null ? categoryId : 1L;
    }

    public void setCategoryId(Object catId) {
        if (catId instanceof Number n) {
            this.categoryId = n.longValue();
        } else if (catId instanceof String s) {
            try {
                this.categoryId = Long.parseLong(s.replaceAll("[^0-9]", ""));
            } catch (Exception ignored) {}
        }
    }

    public void setCategory(Object cat) {
        if (cat instanceof Map<?, ?> map) {
            Object idObj = map.get("id");
            if (idObj instanceof Number n) {
                this.categoryId = n.longValue();
            } else if (idObj instanceof String s) {
                try {
                    this.categoryId = Long.parseLong(s.replaceAll("[^0-9]", ""));
                } catch (Exception ignored) {}
            }
        } else if (cat instanceof Number n) {
            this.categoryId = n.longValue();
        }
    }

    public Long getBrandId() {
        return brandId != null ? brandId : 1L;
    }

    public void setBrandId(Object brId) {
        if (brId instanceof Number n) {
            this.brandId = n.longValue();
        } else if (brId instanceof String s) {
            try {
                this.brandId = Long.parseLong(s.replaceAll("[^0-9]", ""));
            } catch (Exception ignored) {}
        }
    }

    public void setBrand(Object br) {
        if (br instanceof Map<?, ?> map) {
            Object idObj = map.get("id");
            if (idObj instanceof Number n) {
                this.brandId = n.longValue();
            } else if (idObj instanceof String s) {
                try {
                    this.brandId = Long.parseLong(s.replaceAll("[^0-9]", ""));
                } catch (Exception ignored) {}
            }
        } else if (br instanceof Number n) {
            this.brandId = n.longValue();
        }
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
        return originalPrice != null ? originalPrice : (sellingPrice != null ? sellingPrice : BigDecimal.ZERO);
    }

    public void setOriginalPrice(BigDecimal originalPrice) {
        this.originalPrice = originalPrice;
    }

    public BigDecimal getSellingPrice() {
        return sellingPrice;
    }

    public void setSellingPrice(BigDecimal sellingPrice) {
        this.sellingPrice = sellingPrice;
        if (this.originalPrice == null) {
            this.originalPrice = sellingPrice;
        }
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

    public void setIsFeatured(Boolean featured) {
        if (featured != null) this.featured = featured;
    }

    public boolean isBestSeller() {
        return bestSeller;
    }

    public void setBestSeller(boolean bestSeller) {
        this.bestSeller = bestSeller;
    }

    public void setIsBestSeller(Boolean bestSeller) {
        if (bestSeller != null) this.bestSeller = bestSeller;
    }

    public boolean isNewArrival() {
        return newArrival;
    }

    public void setNewArrival(boolean newArrival) {
        this.newArrival = newArrival;
    }

    public void setIsNewArrival(Boolean newArrival) {
        if (newArrival != null) this.newArrival = newArrival;
    }

    public String getWarrantyInfo() {
        return warrantyInfo;
    }

    public void setWarrantyInfo(String warrantyInfo) {
        this.warrantyInfo = warrantyInfo;
    }

    public void setWarranty(String warranty) {
        if (warranty != null && !warranty.isBlank()) {
            this.warrantyInfo = warranty;
        }
    }

    public String getReturnPolicy() {
        return returnPolicy;
    }

    public void setReturnPolicy(String returnPolicy) {
        this.returnPolicy = returnPolicy;
    }

    public void setDeliveryInfo(String deliveryInfo) {
        if (deliveryInfo != null && !deliveryInfo.isBlank()) {
            this.returnPolicy = deliveryInfo;
        }
    }

    public void setThumbnail(String thumb) {
        if (thumb != null && !thumb.isBlank()) {
            if (images == null) {
                images = new ArrayList<>();
            }
            images.add(0, new ProductImageDto(thumb, true, 0));
        }
    }

    public List<ProductImageDto> getImages() {
        return images;
    }

    public void setImages(List<?> rawImages) {
        if (rawImages == null) return;
        this.images = new ArrayList<>();
        int order = 0;
        for (Object item : rawImages) {
            if (item == null) continue;
            if (item instanceof String url) {
                if (!url.isBlank()) {
                    this.images.add(new ProductImageDto(url, order == 0, order++));
                }
            } else if (item instanceof Map<?, ?> map) {
                String url = (String) map.get("imageUrl");
                if (url == null) url = (String) map.get("url");
                if (url != null && !url.isBlank()) {
                    boolean isPrimary = Boolean.TRUE.equals(map.get("isPrimary")) || order == 0;
                    this.images.add(new ProductImageDto(url, isPrimary, order++));
                }
            } else if (item instanceof ProductImageDto pid) {
                this.images.add(pid);
            }
        }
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
}
