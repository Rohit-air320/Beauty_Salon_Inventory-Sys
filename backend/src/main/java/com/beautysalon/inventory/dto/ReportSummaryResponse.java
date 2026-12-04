package com.beautysalon.inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
@AllArgsConstructor
public class ReportSummaryResponse {
    private Double totalRevenue;
    private Long totalWorkEntries;
    private Map<String, Double> revenueByService;
    private Map<String, Double> revenueByDate;
    private List<Map<String, Object>> topServices;
    private Double totalExpenses;
    private Double netProfit;
    private Map<String, Double> paymentMethodBreakdown;
}
