package com.beautysalon.inventory.controller;

import com.beautysalon.inventory.dto.BurnRateItemResponse;
import com.beautysalon.inventory.dto.InventoryItemRequest;
import com.beautysalon.inventory.dto.StockAdjustmentRequest;
import com.beautysalon.inventory.entity.InventoryItem;
import com.beautysalon.inventory.service.InventoryItemService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryItemController {

    private final InventoryItemService service;

    @GetMapping
    public List<InventoryItem> getAll() {
        return service.getAll();
    }

    @GetMapping("/low-stock")
    public List<InventoryItem> getLowStock() {
        return service.getLowStock();
    }

    @GetMapping("/{id}")
    public InventoryItem getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public InventoryItem create(@Valid @RequestBody InventoryItemRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public InventoryItem update(@PathVariable Long id, @RequestBody InventoryItemRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    @PostMapping("/{id}/adjust")
    public InventoryItem adjustStock(@PathVariable Long id, @Valid @RequestBody StockAdjustmentRequest request) {
        return service.adjustStock(id, request);
    }

    @GetMapping("/burn-rate")
    public List<BurnRateItemResponse> getBurnRate(@RequestParam(defaultValue = "7") int days) {
        return service.getBurnRate(days);
    }
}
