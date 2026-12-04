package com.beautysalon.inventory.repository;

import com.beautysalon.inventory.entity.InventoryItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InventoryItemRepository extends JpaRepository<InventoryItem, Long> {

    @org.springframework.data.jpa.repository.Query(
        "SELECT i FROM InventoryItem i WHERE i.quantity <= i.lowStockThreshold"
    )
    List<InventoryItem> findLowStockItems();
}
