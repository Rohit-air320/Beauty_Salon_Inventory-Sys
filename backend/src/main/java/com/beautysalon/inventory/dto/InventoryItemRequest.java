package com.beautysalon.inventory.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

@Data
public class InventoryItemRequest {
    @NotBlank
    private String name;
    @NotNull
    @PositiveOrZero
    private Integer quantity;
    private Double price;
    private Integer lowStockThreshold;
}
