package com.beautysalon.inventory.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class WorkEntryLineItemRequest {
    @NotBlank
    private String serviceName;
    @NotNull
    private Integer quantity;
    @NotNull
    private Double unitPrice;
}
