package com.technova.inventory.service;

import com.technova.common.PagedResponse;
import com.technova.common.exception.BadRequestException;
import com.technova.common.exception.ResourceNotFoundException;
import com.technova.inventory.dto.InventoryAdjustmentRequest;
import com.technova.inventory.dto.InventoryTransactionDto;
import com.technova.inventory.entity.InventoryTransaction;
import com.technova.inventory.entity.TransactionType;
import com.technova.inventory.repository.InventoryTransactionRepository;
import com.technova.product.entity.Product;
import com.technova.product.entity.ProductVariant;
import com.technova.product.repository.ProductRepository;
import com.technova.product.repository.ProductVariantRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class InventoryService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final InventoryTransactionRepository transactionRepository;

    public InventoryService(
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            InventoryTransactionRepository transactionRepository) {
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional
    public InventoryTransactionDto adjustInventory(InventoryAdjustmentRequest request, String adminEmail) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.getProductId()));

        ProductVariant variant = null;
        if (request.getVariantId() != null) {
            variant = variantRepository.findById(request.getVariantId())
                    .orElseThrow(() -> new ResourceNotFoundException("Variant not found with id: " + request.getVariantId()));
        }

        int currentStock = variant != null ? variant.getStockQuantity() : product.getStockQuantity();
        int newStock = currentStock + request.getQuantityChange();

        if (newStock < 0) {
            throw new BadRequestException("Adjustment would cause stock to be negative (" + newStock + "). Current: " + currentStock);
        }

        if (variant != null) {
            variant.setStockQuantity(newStock);
            variantRepository.save(variant);
        } else {
            product.setStockQuantity(newStock);
            productRepository.save(product);
        }

        InventoryTransaction tx = new InventoryTransaction(
                product,
                variant,
                TransactionType.MANUAL_ADJUSTMENT,
                request.getQuantityChange(),
                newStock,
                request.getReason(),
                "MANUAL-" + System.currentTimeMillis(),
                adminEmail
        );
        InventoryTransaction savedTx = transactionRepository.save(tx);
        return mapToDto(savedTx);
    }

    @Transactional
    public void deductStockForOrder(Product product, ProductVariant variant, int quantity, String orderNumber) {
        int currentStock = variant != null ? variant.getStockQuantity() : product.getStockQuantity();
        if (currentStock < quantity) {
            throw new BadRequestException("Insufficient inventory for " + product.getName() + " (requested: " + quantity + ", available: " + currentStock + ")");
        }

        int newStock = currentStock - quantity;
        if (variant != null) {
            variant.setStockQuantity(newStock);
            variantRepository.save(variant);
        } else {
            product.setStockQuantity(newStock);
            productRepository.save(product);
        }

        InventoryTransaction tx = new InventoryTransaction(
                product,
                variant,
                TransactionType.SALE,
                -quantity,
                newStock,
                "Order fulfillment for #" + orderNumber,
                orderNumber,
                "ORDER_SYSTEM"
        );
        transactionRepository.save(tx);
    }

    @Transactional
    public void restoreStockForOrder(Product product, ProductVariant variant, int quantity, String orderNumber) {
        int currentStock = variant != null ? variant.getStockQuantity() : product.getStockQuantity();
        int newStock = currentStock + quantity;

        if (variant != null) {
            variant.setStockQuantity(newStock);
            variantRepository.save(variant);
        } else {
            product.setStockQuantity(newStock);
            productRepository.save(product);
        }

        InventoryTransaction tx = new InventoryTransaction(
                product,
                variant,
                TransactionType.RETURN,
                quantity,
                newStock,
                "Restock from cancelled order #" + orderNumber,
                orderNumber,
                "ORDER_SYSTEM"
        );
        transactionRepository.save(tx);
    }

    @Transactional(readOnly = true)
    public PagedResponse<InventoryTransactionDto> getRecentTransactions(int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size));
        Page<InventoryTransaction> p = transactionRepository.findAllByOrderByCreatedAtDesc(pageable);
        List<InventoryTransactionDto> dtos = p.getContent().stream().map(this::mapToDto).collect(Collectors.toList());

        return new PagedResponse<>(dtos, p.getNumber(), p.getSize(), p.getTotalElements(), p.getTotalPages(), p.isLast());
    }

    public InventoryTransactionDto mapToDto(InventoryTransaction tx) {
        InventoryTransactionDto dto = new InventoryTransactionDto();
        dto.setId(tx.getId());
        dto.setProductId(tx.getProduct().getId());
        dto.setProductName(tx.getProduct().getName());
        dto.setProductSku(tx.getProduct().getSku());
        if (tx.getVariant() != null) {
            dto.setVariantId(tx.getVariant().getId());
        }
        dto.setTransactionType(tx.getTransactionType().name());
        dto.setQuantityChange(tx.getQuantityChange());
        dto.setStockAfter(tx.getStockAfter());
        dto.setReason(tx.getReason());
        dto.setReferenceId(tx.getReferenceId());
        dto.setPerformedBy(tx.getPerformedBy());
        dto.setCreatedAt(tx.getCreatedAt());
        return dto;
    }
}

