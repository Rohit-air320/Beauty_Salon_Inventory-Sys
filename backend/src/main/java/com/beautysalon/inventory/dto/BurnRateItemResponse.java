package com.beautysalon.inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class BurnRateItemResponse {
    private Long itemId;
    private String name;
    private Integer currentQuantity;
    private Integer usedInPeriod;
    private Integer periodDays;
    private Double avgPerDay;
    private Double daysUntilStockout;
}
