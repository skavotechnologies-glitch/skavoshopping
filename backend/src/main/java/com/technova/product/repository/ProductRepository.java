package com.technova.product.repository;

import com.technova.product.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    Optional<Product> findBySlug(String slug);
    Optional<Product> findBySku(String sku);

    boolean existsBySku(String sku);
    boolean existsBySlug(String slug);

    Page<Product> findByActiveTrue(Pageable pageable);
    List<Product> findByActiveTrueAndFeaturedTrue(Pageable pageable);
    List<Product> findByActiveTrueAndBestSellerTrue(Pageable pageable);
    List<Product> findByActiveTrueAndNewArrivalTrue(Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.active = true AND p.discountPercentage >= :minDiscount ORDER BY p.discountPercentage DESC")
    List<Product> findSpecialDeals(@Param("minDiscount") int minDiscount, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.active = true AND (LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(p.shortDescription) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(p.brand.name) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Product> searchProducts(@Param("keyword") String keyword, Pageable pageable);

    long countByActiveTrue();

    @Query("SELECT COUNT(p) FROM Product p WHERE p.stockQuantity <= :threshold")
    long countLowStockProducts(@Param("threshold") int threshold);

    @Query("SELECT p FROM Product p WHERE p.stockQuantity <= :threshold ORDER BY p.stockQuantity ASC")
    List<Product> findLowStockProducts(@Param("threshold") int threshold, Pageable pageable);
}

