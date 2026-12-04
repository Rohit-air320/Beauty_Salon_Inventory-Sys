package com.beautysalon.inventory.service;

import com.beautysalon.inventory.dto.BurnRateItemResponse;
import com.beautysalon.inventory.dto.InventoryItemRequest;
import com.beautysalon.inventory.dto.StockAdjustmentRequest;
import com.beautysalon.inventory.entity.InventoryAdjustment;
import com.beautysalon.inventory.entity.InventoryItem;
import com.beautysalon.inventory.exception.ResourceNotFoundException;
import com.beautysalon.inventory.repository.InventoryAdjustmentRepository;
import com.beautysalon.inventory.repository.InventoryItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InventoryItemService {

    private final InventoryItemRepository repository;
    private final InventoryAdjustmentRepository adjustmentRepository;

    public List<InventoryItem> getAll() {
        return repository.findAll();
    }

    public List<InventoryItem> getLowStock() {
        return repository.findLowStockItems();
    }

    public InventoryItem getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory item not found with id " + id));
    }

    public InventoryItem create(InventoryItemRequest request) {
        InventoryItem item = InventoryItem.builder()
                .name(request.getName())
                .quantity(request.getQuantity())
                .price(request.getPrice() != null ? request.getPrice() : 0.0)
                .lowStockThreshold(request.getLowStockThreshold() != null ? request.getLowStockThreshold() : 5)
                .build();
        return repository.save(item);
    }

    public InventoryItem update(Long id, InventoryItemRequest request) {
        InventoryItem existing = getById(id);
        if (request.getName() != null) existing.setName(request.getName());
        if (request.getQuantity() != null) existing.setQuantity(request.getQuantity());
        if (request.getPrice() != null) existing.setPrice(request.getPrice());
        if (request.getLowStockThreshold() != null) existing.setLowStockThreshold(request.getLowStockThreshold());
        return repository.save(existing);
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Inventory item not found with id " + id);
        }
        repository.deleteById(id);
    }

    /**
     * Applies a stock change (positive = restock, negative = usage) and logs it,
     * so burn-rate can later be derived from the adjustment history.
     */
    @Transactional
    public InventoryItem adjustStock(Long id, StockAdjustmentRequest request) {
        InventoryItem item = getById(id);
        int newQuantity = item.getQuantity() + request.getDelta();
        item.setQuantity(Math.max(newQuantity, 0));
        repository.save(item);

        InventoryAdjustment adjustment = InventoryAdjustment.builder()
                .inventoryItem(item)
                .changeAmount(request.getDelta())
                .note(request.getNote())
                .build();
        adjustmentRepository.save(adjustment);

        return item;
    }

    /**
     * Ranks items by how fast they're being used up over the last `days`,
     * based on logged usage adjustments (negative changeAmount).
     */
    public List<BurnRateItemResponse> getBurnRate(int days) {
        LocalDateTime cutoff = LocalDateTime.now().minusDays(days);
        List<InventoryAdjustment> recent = adjustmentRepository.findByCreatedAtAfter(cutoff);

        Map<Long, Integer> usedByItem = recent.stream()
                .filter(a -> a.getChangeAmount() < 0)
                .collect(Collectors.groupingBy(
                        a -> a.getInventoryItem().getId(),
                        Collectors.summingInt(a -> -a.getChangeAmount())
                ));

        return usedByItem.entrySet().stream()
                .map(e -> {
                    InventoryItem item = getById(e.getKey());
                    int used = e.getValue();
                    double avgPerDay = used / (double) days;
                    double daysUntilStockout = avgPerDay > 0 ? item.getQuantity() / avgPerDay : Double.POSITIVE_INFINITY;
                    return new BurnRateItemResponse(
                            item.getId(),
                            item.getName(),
                            item.getQuantity(),
                            used,
                            days,
                            avgPerDay,
                            daysUntilStockout
                    );
                })
                .sorted(Comparator.comparingDouble(BurnRateItemResponse::getDaysUntilStockout))
                .limit(5)
                .collect(Collectors.toList());
    }
}
