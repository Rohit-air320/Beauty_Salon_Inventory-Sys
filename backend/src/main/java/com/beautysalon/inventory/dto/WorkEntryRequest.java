package com.beautysalon.inventory.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class WorkEntryRequest {
    @NotNull
    private LocalDate date;
    @NotEmpty
    private List<WorkEntryLineItemRequest> services;
    private String notes;
    private String paymentMethod;
}
