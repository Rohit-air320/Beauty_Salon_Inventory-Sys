
package com.beautysalon.inventory.controller;

import com.beautysalon.inventory.dto.ProfileImageResponse;
import com.beautysalon.inventory.dto.ProfileResponse;
import com.beautysalon.inventory.dto.ProfileUpdateRequest;
import com.beautysalon.inventory.entity.User;
import com.beautysalon.inventory.service.ProfileImageService;
import com.beautysalon.inventory.service.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;
    private final ProfileImageService profileImageService;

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

    @PostMapping("/image")
    public ProfileImageResponse uploadProfileImage(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) throws Exception {

        profileImageService.uploadProfileImage(
                authentication.getName(),
                file
        );

        return new ProfileImageResponse(
                "Profile image uploaded successfully",
                "/api/profile/image"
        );
    }

    @GetMapping("/image")
    public ResponseEntity<byte[]> getProfileImage(
            Authentication authentication) {

        User user = profileImageService.getProfileImage(
                authentication.getName()
        );

        if (user.getProfileImage() == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        user.getProfileImageType()
                ))
                .body(user.getProfileImage());
    }

    @DeleteMapping("/image")
    public ProfileImageResponse removeProfileImage(
            Authentication authentication) {

        profileImageService.removeProfileImage(
                authentication.getName()
        );

        return new ProfileImageResponse(
                "Profile image removed successfully",
                null
        );
    }
}
