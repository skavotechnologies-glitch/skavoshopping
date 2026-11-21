package com.technova.brand.service;

import com.technova.brand.dto.BrandDto;
import com.technova.brand.entity.Brand;
import com.technova.brand.repository.BrandRepository;
import com.technova.common.exception.ConflictException;
import com.technova.common.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BrandService {

    private final BrandRepository brandRepository;

    public BrandService(BrandRepository brandRepository) {
        this.brandRepository = brandRepository;
    }

    @Transactional(readOnly = true)
    public List<BrandDto> getAllActiveBrands() {
        return brandRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BrandDto> getAllBrands() {
        return brandRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public BrandDto getBrandBySlug(String slug) {
        Brand brand = brandRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with slug: " + slug));
        return mapToDto(brand);
    }

    @Transactional
    public BrandDto createBrand(BrandDto dto) {
        String slug = dto.getSlug();
        if (slug == null || slug.isBlank()) {
            slug = dto.getName().toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        }

        if (brandRepository.existsBySlug(slug)) {
            throw new ConflictException("Brand with slug already exists: " + slug);
        }

        Brand brand = new Brand();
        brand.setName(dto.getName().trim());
        brand.setSlug(slug);
        brand.setDescription(dto.getDescription());
        brand.setLogoUrl(dto.getLogoUrl());
        brand.setActive(dto.isActive());

        Brand saved = brandRepository.save(brand);
        return mapToDto(saved);
    }

    @Transactional
    public BrandDto updateBrand(Long id, BrandDto dto) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + id));

        brand.setName(dto.getName().trim());
        brand.setDescription(dto.getDescription());
        brand.setLogoUrl(dto.getLogoUrl());
        brand.setActive(dto.isActive());

        Brand saved = brandRepository.save(brand);
        return mapToDto(saved);
    }

    @Transactional
    public void deleteBrand(Long id) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + id));
        brandRepository.delete(brand);
    }

    public BrandDto mapToDto(Brand b) {
        BrandDto dto = new BrandDto();
        dto.setId(b.getId());
        dto.setName(b.getName());
        dto.setSlug(b.getSlug());
        dto.setDescription(b.getDescription());
        dto.setLogoUrl(b.getLogoUrl());
        dto.setActive(b.isActive());
        return dto;
    }
}

