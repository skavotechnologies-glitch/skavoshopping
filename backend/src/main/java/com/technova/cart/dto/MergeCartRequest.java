package com.technova.cart.dto;

import java.util.List;

public class MergeCartRequest {
    private List<AddToCartRequest> items;

    public MergeCartRequest() {}

    public List<AddToCartRequest> getItems() {
        return items;
    }

    public void setItems(List<AddToCartRequest> items) {
        this.items = items;
    }
}

