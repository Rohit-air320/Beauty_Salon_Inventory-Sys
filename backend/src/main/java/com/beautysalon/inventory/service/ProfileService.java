package com.beautysalon.inventory.service;

import com.beautysalon.inventory.dto.ProfileResponse;
import com.beautysalon.inventory.dto.ProfileUpdateRequest;
import com.beautysalon.inventory.entity.User;
import com.beautysalon.inventory.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;

    public ProfileResponse getProfile(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String displayName = user.getDisplayName();

        if (displayName == null || displayName.isBlank()) {
            displayName = user.getUsername();
        }

        return new ProfileResponse(user.getUsername(), displayName);
    }

    public ProfileResponse updateProfile(String username, String displayName) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setDisplayName(displayName.trim());

        User updatedUser = userRepository.save(user);

        return new ProfileResponse(
                updatedUser.getUsername(),
                updatedUser.getDisplayName()
        );
    }
}