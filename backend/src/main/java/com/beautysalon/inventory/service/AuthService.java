
package com.beautysalon.inventory.service;

import com.beautysalon.inventory.dto.LoginRequest;
import com.beautysalon.inventory.dto.LoginResponse;
import com.beautysalon.inventory.entity.User;
import com.beautysalon.inventory.repository.UserRepository;
import com.beautysalon.inventory.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Value("${app.security.password-change-code:}")
    private String configuredSecurityCode;

    public LoginResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(),
                        request.getPassword()
                )
        );

        String token = jwtUtil.generateToken(request.getUsername());
        return new LoginResponse(token, request.getUsername());
    }

    /** Called on startup to make sure a default admin account exists. */
    public void ensureDefaultAdmin(String username, String rawPassword) {
        if (!userRepository.existsByUsername(username)) {
            User admin = User.builder()
                    .username(username)
                    .password(passwordEncoder.encode(rawPassword))
                    .role("ADMIN")
                    .build();

            userRepository.save(admin);
        }
    }

    public void changePassword(
            String username,
            String currentPassword,
            String newPassword,
            String securityCode) {

        if (configuredSecurityCode == null ||
                configuredSecurityCode.isBlank()) {
            throw new IllegalStateException(
                    "Password change security code is not configured"
            );
        }

        boolean validSecurityCode = MessageDigest.isEqual(
                securityCode.getBytes(StandardCharsets.UTF_8),
                configuredSecurityCode.getBytes(StandardCharsets.UTF_8)
        );

        if (!validSecurityCode) {
            throw new RuntimeException("Invalid security code");
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }
}
