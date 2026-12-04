package com.beautysalon.inventory.service;

import com.beautysalon.inventory.dto.ReportSummaryResponse;
import com.beautysalon.inventory.entity.Expense;
import com.beautysalon.inventory.entity.WorkEntry;
import com.beautysalon.inventory.entity.WorkEntryLineItem;
import com.beautysalon.inventory.repository.ExpenseRepository;
import com.beautysalon.inventory.repository.WorkEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final WorkEntryRepository workEntryRepository;
    private final ExpenseRepository expenseRepository;
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ISO_LOCAL_DATE;

    public ReportSummaryResponse getSummary(LocalDate start, LocalDate end) {
        List<WorkEntry> entries = (start != null && end != null)
                ? workEntryRepository.findByDateBetweenOrderByDateDesc(start, end)
                : workEntryRepository.findAll();

        List<Expense> expenses = (start != null && end != null)
                ? expenseRepository.findByDateBetweenOrderByDateDesc(start, end)
                : expenseRepository.findAll();

        double totalRevenue = entries.stream().mapToDouble(WorkEntry::getTotalAmount).sum();
        double totalExpenses = expenses.stream().mapToDouble(Expense::getAmount).sum();

        Map<String, Double> revenueByService = new LinkedHashMap<>();
        Map<String, Double> revenueByDate = new LinkedHashMap<>();
        Map<String, Double> paymentMethodBreakdown = new LinkedHashMap<>();

        for (WorkEntry entry : entries) {
            String dateKey = entry.getDate().format(DATE_FMT);
            revenueByDate.merge(dateKey, entry.getTotalAmount(), Double::sum);

            String method = entry.getPaymentMethod() != null ? entry.getPaymentMethod() : "CASH";
            paymentMethodBreakdown.merge(method, entry.getTotalAmount(), Double::sum);

            for (WorkEntryLineItem li : entry.getLineItems()) {
                double lineTotal = li.getUnitPrice() * li.getQuantity();
                revenueByService.merge(li.getServiceName(), lineTotal, Double::sum);
            }
        }

        List<Map<String, Object>> topServices = revenueByService.entrySet().stream()
                .sorted((a, b) -> Double.compare(b.getValue(), a.getValue()))
                .limit(5)
                .map(e -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("service", e.getKey());
                    m.put("revenue", e.getValue());
                    return m;
                })
                .collect(Collectors.toList());

        return new ReportSummaryResponse(
                totalRevenue,
                (long) entries.size(),
                revenueByService,
                revenueByDate,
                topServices,
                totalExpenses,
                totalRevenue - totalExpenses,
                paymentMethodBreakdown
        );
    }
}
