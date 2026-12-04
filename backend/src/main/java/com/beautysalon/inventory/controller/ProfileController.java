package com.beautysalon.inventory.controller;

import com.beautysalon.inventory.dto.ProfileResponse;
import com.beautysalon.inventory.dto.ProfileUpdateRequest;
import com.beautysalon.inventory.service.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    public ProfileResponse getProfile(Authentication authentication) {
        return profileService.getProfile(authentication.getName());
    }

    @PutMapping
    public ProfileResponse updateProfile(
            @Valid @RequestBody ProfileUpdateRequest request,
            Authentication authentication) {

        return profileService.updateProfile(
                authentication.getName(),
                request.getDisplayName()
        );
    }
}