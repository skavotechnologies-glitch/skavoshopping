package com.technova.product.service;

import com.technova.brand.dto.BrandDto;
import com.technova.brand.entity.Brand;
import com.technova.brand.repository.BrandRepository;
import com.technova.category.dto.CategoryDto;
import com.technova.category.entity.Category;
import com.technova.category.repository.CategoryRepository;
import com.technova.common.PagedResponse;
import com.technova.common.exception.BadRequestException;
import com.technova.common.exception.ConflictException;
import com.technova.common.exception.ResourceNotFoundException;
import com.technova.product.dto.*;
import com.technova.product.entity.Product;
import com.technova.product.entity.ProductImage;
import com.technova.product.entity.ProductSpecification;
import com.technova.product.entity.ProductVariant;
import com.technova.product.repository.ProductRepository;
import com.technova.product.repository.ProductVariantRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;

    public ProductService(
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            CategoryRepository categoryRepository,
            BrandRepository brandRepository) {
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
    }

    @Transactional(readOnly = true)
    public PagedResponse<ProductDto> getFilteredProducts(ProductFilterParams params) {
        Sort sort = switch (params.getSort() != null ? params.getSort() : "featured") {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "sellingPrice");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "sellingPrice");
            case "rating" -> Sort.by(Sort.Direction.DESC, "averageRating");
            case "newest" -> Sort.by(Sort.Direction.DESC, "createdAt");
            default -> Sort.by(Sort.Direction.DESC, "featured").and(Sort.by(Sort.Direction.DESC, "id"));
        };

        Pageable pageable = PageRequest.of(Math.max(0, params.getPage()), Math.max(1, params.getSize()), sort);

        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Only active products for customer listing
            predicates.add(cb.isTrue(root.get("active")));

            if (params.getSearch() != null && !params.getSearch().isBlank()) {
                String search = "%" + params.getSearch().toLowerCase().trim() + "%";
                Predicate nameMatch = cb.like(cb.lower(root.get("name")), search);
                Predicate descMatch = cb.like(cb.lower(root.get("shortDescription")), search);
                Predicate brandMatch = cb.like(cb.lower(root.get("brand").get("name")), search);
                predicates.add(cb.or(nameMatch, descMatch, brandMatch));
            }

            if (params.getCategory() != null && !params.getCategory().isBlank()) {
                Predicate catSlug = cb.equal(cb.lower(root.get("category").get("slug")), params.getCategory().toLowerCase().trim());
                Predicate catName = cb.equal(cb.lower(root.get("category").get("name")), params.getCategory().toLowerCase().trim());
                predicates.add(cb.or(catSlug, catName));
            }

            if (params.getBrand() != null && !params.getBrand().isBlank()) {
                Predicate brandSlug = cb.equal(cb.lower(root.get("brand").get("slug")), params.getBrand().toLowerCase().trim());
                Predicate brandName = cb.equal(cb.lower(root.get("brand").get("name")), params.getBrand().toLowerCase().trim());
                predicates.add(cb.or(brandSlug, brandName));
            }

            if (params.getMinPrice() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("sellingPrice"), params.getMinPrice()));
            }

            if (params.getMaxPrice() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("sellingPrice"), params.getMaxPrice()));
            }

            if (params.getRating() != null && params.getRating() > 0) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("averageRating"), BigDecimal.valueOf(params.getRating())));
            }

            if (Boolean.TRUE.equals(params.getInStock())) {
                predicates.add(cb.greaterThan(root.get("stockQuantity"), root.get("reservedQuantity")));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Product> pageResult = productRepository.findAll(spec, pageable);
        List<ProductDto> content = pageResult.getContent().stream().map(this::mapToDto).collect(Collectors.toList());

        return new PagedResponse<>(
                content,
                pageResult.getNumber(),
                pageResult.getSize(),
                pageResult.getTotalElements(),
                pageResult.getTotalPages(),
                pageResult.isLast()
        );
    }

    @Transactional(readOnly = true)
    public ProductDto getProductBySlug(String slug) {
        Product product = productRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with slug: " + slug));
        return mapToDto(product);
    }

    @Transactional(readOnly = true)
    public ProductDto getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return mapToDto(product);
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getFeaturedProducts(int limit) {
        Pageable pageable = PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "createdAt"));
        return productRepository.findByActiveTrueAndFeaturedTrue(pageable).stream()
                .map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getBestSellers(int limit) {
        Pageable pageable = PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "totalReviews"));
        return productRepository.findByActiveTrueAndBestSellerTrue(pageable).stream()
                .map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getNewArrivals(int limit) {
        Pageable pageable = PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "createdAt"));
        return productRepository.findByActiveTrueAndNewArrivalTrue(pageable).stream()
                .map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getSpecialDeals(int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        return productRepository.findSpecialDeals(10, pageable).stream()
                .map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getTrendingProducts(int limit) {
        Pageable pageable = PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "averageRating"));
        return productRepository.findByActiveTrue(pageable).getContent().stream()
                .map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional
    public ProductDto createProduct(ProductCreateDto dto) {
        if (productRepository.existsBySku(dto.getSku().trim())) {
            throw new ConflictException("Product SKU already exists: " + dto.getSku());
        }

        String slug = dto.getSlug();
        if (slug == null || slug.isBlank()) {
            slug = dto.getName().toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        }
        if (productRepository.existsBySlug(slug)) {
            slug = slug + "-" + System.currentTimeMillis() % 10000;
        }

        Long catId = dto.getCategoryId() != null ? dto.getCategoryId() : 1L;
        Category category = categoryRepository.findById(catId)
                .orElseGet(() -> categoryRepository.findAll().stream().findFirst()
                        .orElseThrow(() -> new ResourceNotFoundException("No categories exist in system.")));

        Long brId = dto.getBrandId() != null ? dto.getBrandId() : 1L;
        Brand brand = brandRepository.findById(brId)
                .orElseGet(() -> brandRepository.findAll().stream().findFirst()
                        .orElseThrow(() -> new ResourceNotFoundException("No brands exist in system.")));

        Product product = new Product();
        product.setName(dto.getName().trim());
        product.setSlug(slug);
        product.setSku(dto.getSku().trim().toUpperCase());
        product.setCategory(category);
        product.setBrand(brand);
        product.setShortDescription(dto.getShortDescription());
        product.setDescription(dto.getDescription());
        product.setOriginalPrice(dto.getOriginalPrice());
        product.setSellingPrice(dto.getSellingPrice());

        // Calculate discount percentage automatically if not provided
        if (dto.getDiscountPercentage() > 0) {
            product.setDiscountPercentage(dto.getDiscountPercentage());
        } else if (dto.getOriginalPrice().compareTo(dto.getSellingPrice()) > 0) {
            BigDecimal diff = dto.getOriginalPrice().subtract(dto.getSellingPrice());
            int discount = diff.multiply(BigDecimal.valueOf(100)).divide(dto.getOriginalPrice(), java.math.RoundingMode.HALF_UP).intValue();
            product.setDiscountPercentage(discount);
        }

        product.setStockQuantity(dto.getStockQuantity());
        product.setActive(dto.isActive());
        product.setFeatured(dto.isFeatured());
        product.setBestSeller(dto.isBestSeller());
        product.setNewArrival(dto.isNewArrival());
        product.setWarrantyInfo(dto.getWarrantyInfo());
        product.setReturnPolicy(dto.getReturnPolicy());

        // Images
        if (dto.getImages() != null) {
            for (int i = 0; i < dto.getImages().size(); i++) {
                ProductImageDto imgDto = dto.getImages().get(i);
                ProductImage image = new ProductImage(product, imgDto.getImageUrl(), imgDto.getAltText(), i, i == 0);
                product.getImages().add(image);
            }
        }

        // Specifications
        if (dto.getSpecifications() != null) {
            for (int i = 0; i < dto.getSpecifications().size(); i++) {
                ProductSpecDto specDto = dto.getSpecifications().get(i);
                ProductSpecification spec = new ProductSpecification(product, specDto.getSpecKey(), specDto.getSpecValue(), i);
                product.getSpecifications().add(spec);
            }
        }

        // Variants
        if (dto.getVariants() != null) {
            for (ProductVariantDto vDto : dto.getVariants()) {
                ProductVariant variant = new ProductVariant();
                variant.setProduct(product);
                variant.setSku(vDto.getSku() != null ? vDto.getSku().trim() : product.getSku() + "-" + vDto.getColor());
                variant.setColor(vDto.getColor());
                variant.setStorage(vDto.getStorage());
                variant.setSize(vDto.getSize());
                variant.setAdditionalPrice(vDto.getAdditionalPrice() != null ? vDto.getAdditionalPrice() : BigDecimal.ZERO);
                variant.setStockQuantity(vDto.getStockQuantity());
                product.getVariants().add(variant);
            }
        }

        Product saved = productRepository.save(product);
        return mapToDto(saved);
    }

    @Transactional
    public ProductDto updateProduct(Long id, ProductCreateDto dto) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        Long catId = dto.getCategoryId() != null ? dto.getCategoryId() : (product.getCategory() != null ? product.getCategory().getId() : 1L);
        Category category = categoryRepository.findById(catId)
                .orElseGet(() -> categoryRepository.findAll().stream().findFirst()
                        .orElseThrow(() -> new ResourceNotFoundException("No categories exist in system.")));

        Long brId = dto.getBrandId() != null ? dto.getBrandId() : (product.getBrand() != null ? product.getBrand().getId() : 1L);
        Brand brand = brandRepository.findById(brId)
                .orElseGet(() -> brandRepository.findAll().stream().findFirst()
                        .orElseThrow(() -> new ResourceNotFoundException("No brands exist in system.")));

        product.setName(dto.getName().trim());
        product.setCategory(category);
        product.setBrand(brand);
        product.setShortDescription(dto.getShortDescription());
        product.setDescription(dto.getDescription());
        product.setOriginalPrice(dto.getOriginalPrice());
        product.setSellingPrice(dto.getSellingPrice());
        product.setDiscountPercentage(dto.getDiscountPercentage());
        product.setStockQuantity(dto.getStockQuantity());
        product.setActive(dto.isActive());
        product.setFeatured(dto.isFeatured());
        product.setBestSeller(dto.isBestSeller());
        product.setNewArrival(dto.isNewArrival());
        product.setWarrantyInfo(dto.getWarrantyInfo());
        product.setReturnPolicy(dto.getReturnPolicy());

        Product saved = productRepository.save(product);
        return mapToDto(saved);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        productRepository.delete(product);
    }

    public ProductDto mapToDto(Product p) {
        ProductDto dto = new ProductDto();
        dto.setId(p.getId());
        dto.setName(p.getName());
        dto.setSlug(p.getSlug());
        dto.setSku(p.getSku());

        if (p.getCategory() != null) {
            CategoryDto cDto = new CategoryDto();
            cDto.setId(p.getCategory().getId());
            cDto.setName(p.getCategory().getName());
            cDto.setSlug(p.getCategory().getSlug());
            dto.setCategory(cDto);
        }

        if (p.getBrand() != null) {
            BrandDto bDto = new BrandDto();
            bDto.setId(p.getBrand().getId());
            bDto.setName(p.getBrand().getName());
            bDto.setSlug(p.getBrand().getSlug());
            bDto.setLogoUrl(p.getBrand().getLogoUrl());
            dto.setBrand(bDto);
        }

        dto.setShortDescription(p.getShortDescription());
        dto.setDescription(p.getDescription());
        dto.setOriginalPrice(p.getOriginalPrice());
        dto.setSellingPrice(p.getSellingPrice());
        dto.setDiscountPercentage(p.getDiscountPercentage());
        dto.setStockQuantity(p.getStockQuantity());
        dto.setAvailableStock(p.getAvailableStock());
        dto.setInStock(p.getAvailableStock() > 0);
        dto.setActive(p.isActive());
        dto.setFeatured(p.isFeatured());
        dto.setBestSeller(p.isBestSeller());
        dto.setNewArrival(p.isNewArrival());
        dto.setAverageRating(p.getAverageRating());
        dto.setTotalReviews(p.getTotalReviews());
        dto.setWarrantyInfo(p.getWarrantyInfo());
        dto.setReturnPolicy(p.getReturnPolicy());
        dto.setCreatedAt(p.getCreatedAt());
        dto.setUpdatedAt(p.getUpdatedAt());

        // Images mapping
        if (p.getImages() != null && !p.getImages().isEmpty()) {
            dto.setPrimaryImage(p.getImages().get(0).getImageUrl());
            List<ProductImageDto> imgDtos = p.getImages().stream().map(img ->
                new ProductImageDto(img.getId(), img.getImageUrl(), img.getAltText(), img.getDisplayOrder(), img.isPrimary())
            ).collect(Collectors.toList());
            dto.setImages(imgDtos);
        } else {
            dto.setPrimaryImage("https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80");
        }

        // Specifications mapping
        if (p.getSpecifications() != null) {
            List<ProductSpecDto> specDtos = p.getSpecifications().stream().map(s ->
                new ProductSpecDto(s.getId(), s.getSpecKey(), s.getSpecValue(), s.getDisplayOrder())
            ).collect(Collectors.toList());
            dto.setSpecifications(specDtos);
        }

        // Variants mapping
        if (p.getVariants() != null) {
            List<ProductVariantDto> varDtos = p.getVariants().stream().map(v -> {
                ProductVariantDto vDto = new ProductVariantDto();
                vDto.setId(v.getId());
                vDto.setSku(v.getSku());
                vDto.setColor(v.getColor());
                vDto.setStorage(v.getStorage());
                vDto.setSize(v.getSize());
                vDto.setAdditionalPrice(v.getAdditionalPrice());
                vDto.setStockQuantity(v.getStockQuantity());
                return vDto;
            }).collect(Collectors.toList());
            dto.setVariants(varDtos);
        }

        return dto;
    }
}

