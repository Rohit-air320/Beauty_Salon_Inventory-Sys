package com.beautysalon.inventory.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class StockAdjustmentRequest {
    /** Positive to restock, negative to record usage. */
    @NotNull
    private Integer delta;
    private String note;
}
