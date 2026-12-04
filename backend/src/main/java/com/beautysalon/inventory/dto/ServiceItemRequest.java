package com.beautysalon.inventory.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class ServiceItemRequest {
    @NotBlank
    private String name;
    @NotNull
    @Positive
    private Double price;
    private String description;
}
