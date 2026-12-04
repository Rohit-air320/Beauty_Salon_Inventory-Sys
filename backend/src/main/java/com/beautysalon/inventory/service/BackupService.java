package com.beautysalon.inventory.service;

import com.beautysalon.inventory.entity.*;
import com.beautysalon.inventory.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BackupService {

    private final ServiceItemRepository serviceItemRepository;
    private final InventoryItemRepository inventoryItemRepository;
    private final WorkEntryRepository workEntryRepository;

    public Map<String, Object> exportData() {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("services", serviceItemRepository.findAll());
        data.put("inventory", inventoryItemRepository.findAll());
        data.put("workEntries", workEntryRepository.findAll());
        data.put("exportedAt", LocalDateTime.now().toString());
        return data;
    }

    @Transactional
    public void restoreData(List<ServiceItem> services, List<InventoryItem> inventory, List<WorkEntry> workEntries) {
        if (services != null) {
            serviceItemRepository.deleteAll();
            List<ServiceItem> clean = services.stream()
                    .map(s -> ServiceItem.builder().name(s.getName()).price(s.getPrice()).description(s.getDescription()).build())
                    .collect(Collectors.toList());
            serviceItemRepository.saveAll(clean);
        }
        if (inventory != null) {
            inventoryItemRepository.deleteAll();
            List<InventoryItem> clean = inventory.stream()
                    .map(i -> InventoryItem.builder()
                            .name(i.getName()).quantity(i.getQuantity())
                            .price(i.getPrice()).lowStockThreshold(i.getLowStockThreshold())
                            .build())
                    .collect(Collectors.toList());
            inventoryItemRepository.saveAll(clean);
        }
        if (workEntries != null) {
            workEntryRepository.deleteAll();
            for (WorkEntry entry : workEntries) {
                WorkEntry clean = WorkEntry.builder()
                        .date(entry.getDate())
                        .totalAmount(entry.getTotalAmount())
                        .notes(entry.getNotes())
                        .build();
                List<WorkEntryLineItem> items = entry.getLineItems().stream()
                        .map(li -> WorkEntryLineItem.builder()
                                .serviceName(li.getServiceName())
                                .quantity(li.getQuantity())
                                .unitPrice(li.getUnitPrice())
                                .workEntry(clean)
                                .build())
                        .collect(Collectors.toList());
                clean.setLineItems(items);
                workEntryRepository.save(clean);
            }
        }
    }
}
