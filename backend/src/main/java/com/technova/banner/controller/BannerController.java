package com.technova.banner.controller;

import com.technova.banner.dto.BannerDto;
import com.technova.banner.service.BannerService;
import com.technova.common.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/banners")
@Tag(name = "Banners", description = "Public endpoints for storefront promotional banners and hero carousel")
public class BannerController {

    private final BannerService bannerService;

    public BannerController(BannerService bannerService) {
        this.bannerService = bannerService;
    }

    @GetMapping
    @Operation(summary = "List all active promotional hero banners")
    public ResponseEntity<ApiResponse<List<BannerDto>>> getBanners() {
        return ResponseEntity.ok(ApiResponse.ok(bannerService.getActiveBanners()));
    }
}

