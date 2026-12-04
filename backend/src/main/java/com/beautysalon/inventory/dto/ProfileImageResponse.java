package com.beautysalon.inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ProfileImageResponse {

    private String message;
    private String imageUrl;
}