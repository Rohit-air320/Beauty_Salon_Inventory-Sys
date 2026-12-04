
package com.beautysalon.inventory.controller;

import com.beautysalon.inventory.dto.ChangePasswordRequest;
import com.beautysalon.inventory.dto.LoginRequest;
import com.beautysalon.inventory.dto.LoginResponse;
import com.beautysalon.inventory.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PutMapping("/change-password")
    public String changePassword(
            @Valid @RequestBody ChangePasswordRequest request,
            Authentication authentication) {

        authService.changePassword(
                authentication.getName(),
                request.getCurrentPassword(),
                request.getNewPassword(),
                request.getSecurityCode()
        );

        return "Password changed successfully";
    }
}
