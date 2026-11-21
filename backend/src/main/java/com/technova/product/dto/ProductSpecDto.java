package com.technova.product.dto;

public class ProductSpecDto {
    private Long id;
    private String specKey;
    private String specValue;
    private int displayOrder;

    public ProductSpecDto() {}

    public ProductSpecDto(Long id, String specKey, String specValue, int displayOrder) {
        this.id = id;
        this.specKey = specKey;
        this.specValue = specValue;
        this.displayOrder = displayOrder;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getSpecKey() {
        return specKey;
    }

    public void setSpecKey(String specKey) {
        this.specKey = specKey;
    }

    public String getSpecValue() {
        return specValue;
    }

    public void setSpecValue(String specValue) {
        this.specValue = specValue;
    }

    public int getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(int displayOrder) {
        this.displayOrder = displayOrder;
    }
}

