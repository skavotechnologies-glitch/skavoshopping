package com.technova.banner.service;

import com.technova.banner.dto.BannerDto;
import com.technova.banner.entity.Banner;
import com.technova.banner.repository.BannerRepository;
import com.technova.common.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BannerService {

    private final BannerRepository bannerRepository;

    public BannerService(BannerRepository bannerRepository) {
        this.bannerRepository = bannerRepository;
    }

    @Transactional(readOnly = true)
    public List<BannerDto> getActiveBanners() {
        return bannerRepository.findByActiveTrueOrderByDisplayOrderAsc().stream()
                .map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BannerDto> getAllBanners() {
        return bannerRepository.findAllByOrderByDisplayOrderAsc().stream()
                .map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional
    public BannerDto createBanner(BannerDto dto) {
        Banner banner = new Banner();
        banner.setTitle(dto.getTitle().trim());
        banner.setSubtitle(dto.getSubtitle());
        banner.setImageUrl(dto.getImageUrl().trim());
        banner.setLinkUrl(dto.getLinkUrl());
        banner.setBadgeText(dto.getBadgeText());
        banner.setDisplayOrder(dto.getDisplayOrder());
        banner.setActive(dto.isActive());

        Banner saved = bannerRepository.save(banner);
        return mapToDto(saved);
    }

    @Transactional
    public BannerDto updateBanner(Long id, BannerDto dto) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Banner not found with id: " + id));

        banner.setTitle(dto.getTitle().trim());
        banner.setSubtitle(dto.getSubtitle());
        banner.setImageUrl(dto.getImageUrl().trim());
        banner.setLinkUrl(dto.getLinkUrl());
        banner.setBadgeText(dto.getBadgeText());
        banner.setDisplayOrder(dto.getDisplayOrder());
        banner.setActive(dto.isActive());

        Banner saved = bannerRepository.save(banner);
        return mapToDto(saved);
    }

    @Transactional
    public void deleteBanner(Long id) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Banner not found with id: " + id));
        bannerRepository.delete(banner);
    }

    public BannerDto mapToDto(Banner b) {
        BannerDto dto = new BannerDto();
        dto.setId(b.getId());
        dto.setTitle(b.getTitle());
        dto.setSubtitle(b.getSubtitle());
        dto.setImageUrl(b.getImageUrl());
        dto.setLinkUrl(b.getLinkUrl());
        dto.setBadgeText(b.getBadgeText());
        dto.setDisplayOrder(b.getDisplayOrder());
        dto.setActive(b.isActive());
        return dto;
    }
}

