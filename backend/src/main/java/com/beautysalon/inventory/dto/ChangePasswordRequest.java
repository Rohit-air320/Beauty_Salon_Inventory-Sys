
package com.beautysalon.inventory.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ChangePasswordRequest {

    @NotBlank(message = "Current password is required")
    private String currentPassword;

    @NotBlank(message = "New password is required")
    @Size(min = 8, message = "New password must contain at least 8 characters")
    private String newPassword;

    @NotBlank(message = "Security code is required")
    @Size(min = 8, max = 128, message = "Security code must contain 8 to 128 characters")
    private String securityCode;
}
