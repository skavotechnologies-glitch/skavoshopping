package com.technova.product;

import com.technova.brand.entity.Brand;
import com.technova.brand.repository.BrandRepository;
import com.technova.category.entity.Category;
import com.technova.category.repository.CategoryRepository;
import com.technova.common.exception.ConflictException;
import com.technova.product.dto.ProductCreateDto;
import com.technova.product.dto.ProductDto;
import com.technova.product.entity.Product;
import com.technova.product.repository.ProductRepository;
import com.technova.product.repository.ProductVariantRepository;
import com.technova.product.service.ProductService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

public class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private ProductVariantRepository variantRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private BrandRepository brandRepository;

    @InjectMocks
    private ProductService productService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    @DisplayName("Creating product with duplicate SKU should throw ConflictException")
    void testDuplicateSkuRejection() {
        ProductCreateDto dto = new ProductCreateDto();
        dto.setName("Duplicate Phone");
        dto.setSku("DUP-SKU-001");
        dto.setCategoryId(1L);
        dto.setBrandId(1L);
        dto.setOriginalPrice(new BigDecimal("999.00"));
        dto.setSellingPrice(new BigDecimal("899.00"));

        when(productRepository.existsBySku("DUP-SKU-001")).thenReturn(true);

        assertThrows(ConflictException.class, () -> productService.createProduct(dto));
        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    @DisplayName("Valid product create should save product and return complete ProductDto")
    void testValidProductCreate() {
        ProductCreateDto dto = new ProductCreateDto();
        dto.setName("Pixel 9 Pro");
        dto.setSku("GOOG-PIX9P-128");
        dto.setCategoryId(1L);
        dto.setBrandId(1L);
        dto.setOriginalPrice(new BigDecimal("109999.00"));
        dto.setSellingPrice(new BigDecimal("99999.00"));
        dto.setStockQuantity(50);

        Category cat = new Category("Smartphones", "smartphones", "Phones", null, "Phone");
        cat.setId(1L);
        Brand brand = new Brand("Google", "google", "Google brand", null);
        brand.setId(1L);

        when(productRepository.existsBySku("GOOG-PIX9P-128")).thenReturn(false);
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(cat));
        when(brandRepository.findById(1L)).thenReturn(Optional.of(brand));

        Product savedProduct = new Product();
        savedProduct.setId(5L);
        savedProduct.setName("Pixel 9 Pro");
        savedProduct.setSlug("pixel-9-pro");
        savedProduct.setSku("GOOG-PIX9P-128");
        savedProduct.setCategory(cat);
        savedProduct.setBrand(brand);
        savedProduct.setOriginalPrice(new BigDecimal("109999.00"));
        savedProduct.setSellingPrice(new BigDecimal("99999.00"));
        savedProduct.setStockQuantity(50);
        savedProduct.setActive(true);

        when(productRepository.save(any(Product.class))).thenReturn(savedProduct);

        ProductDto result = productService.createProduct(dto);
        assertNotNull(result);
        assertEquals("GOOG-PIX9P-128", result.getSku());
        assertEquals("Pixel 9 Pro", result.getName());
        assertEquals(50, result.getAvailableStock());
    }
}

