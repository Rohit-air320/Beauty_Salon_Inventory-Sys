package com.beautysalon.inventory.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ProfileUpdateRequest {

    @NotBlank(message = "Display name cannot be empty")
    @Size(max = 100, message = "Display name cannot exceed 100 characters")
    private String displayName;
}