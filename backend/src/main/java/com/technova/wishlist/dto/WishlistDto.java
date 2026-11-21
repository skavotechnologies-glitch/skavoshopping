package com.technova.wishlist.dto;

import com.technova.product.dto.ProductDto;

import java.util.ArrayList;
import java.util.List;

public class WishlistDto {
    private Long id;
    private List<ProductDto> items = new ArrayList<>();
    private int totalItems;

    public WishlistDto() {}

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public List<ProductDto> getItems() {
        return items;
    }

    public void setItems(List<ProductDto> items) {
        this.items = items;
    }

    public int getTotalItems() {
        return totalItems;
    }

    public void setTotalItems(int totalItems) {
        this.totalItems = totalItems;
    }
}

