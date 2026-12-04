package com.beautysalon.inventory.service;

import com.beautysalon.inventory.dto.WorkEntryLineItemRequest;
import com.beautysalon.inventory.dto.WorkEntryRequest;
import com.beautysalon.inventory.entity.WorkEntry;
import com.beautysalon.inventory.entity.WorkEntryLineItem;
import com.beautysalon.inventory.exception.ResourceNotFoundException;
import com.beautysalon.inventory.repository.WorkEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WorkEntryService {

    private final WorkEntryRepository repository;

    public List<WorkEntry> getAll() {
        return repository.findAllByOrderByDateDesc();
    }

    public List<WorkEntry> getByDateRange(LocalDate start, LocalDate end) {
        return repository.findByDateBetweenOrderByDateDesc(start, end);
    }

    public WorkEntry getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Work entry not found with id " + id));
    }

    public WorkEntry create(WorkEntryRequest request) {
        WorkEntry entry = WorkEntry.builder()
                .date(request.getDate())
                .notes(request.getNotes())
                .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "CASH")
                .build();

        List<WorkEntryLineItem> lineItems = toLineItems(request.getServices(), entry);
        entry.setLineItems(lineItems);
        entry.setTotalAmount(computeTotal(lineItems));

        return repository.save(entry);
    }

    public WorkEntry update(Long id, WorkEntryRequest request) {
        WorkEntry existing = getById(id);
        existing.setDate(request.getDate());
        existing.setNotes(request.getNotes());
        existing.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "CASH");

        existing.getLineItems().clear();
        List<WorkEntryLineItem> lineItems = toLineItems(request.getServices(), existing);
        existing.getLineItems().addAll(lineItems);
        existing.setTotalAmount(computeTotal(lineItems));

        return repository.save(existing);
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Work entry not found with id " + id);
        }
        repository.deleteById(id);
    }

    private List<WorkEntryLineItem> toLineItems(List<WorkEntryLineItemRequest> requests, WorkEntry parent) {
        return requests.stream().map(r -> WorkEntryLineItem.builder()
                .serviceName(r.getServiceName())
                .quantity(r.getQuantity())
                .unitPrice(r.getUnitPrice())
                .workEntry(parent)
                .build()
        ).collect(Collectors.toList());
    }

    private double computeTotal(List<WorkEntryLineItem> lineItems) {
        return lineItems.stream()
                .mapToDouble(li -> li.getUnitPrice() * li.getQuantity())
                .sum();
    }
}
