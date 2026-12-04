package com.beautysalon.inventory.controller;

import com.beautysalon.inventory.entity.InventoryItem;
import com.beautysalon.inventory.entity.ServiceItem;
import com.beautysalon.inventory.entity.WorkEntry;
import com.beautysalon.inventory.service.BackupService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class BackupController {

    private final BackupService backupService;

    @GetMapping("/export")
    public Map<String, Object> export() {
        return backupService.exportData();
    }

    @PostMapping("/restore")
    public Map<String, String> restore(@RequestBody RestorePayload payload) {
        backupService.restoreData(payload.getServices(), payload.getInventory(), payload.getWorkEntries());
        return Map.of("message", "Data restored successfully");
    }

    /** Wrapper matching the shape produced by /export, so a downloaded backup file can be restored directly. */
    public static class RestorePayload {
        private List<ServiceItem> services;
        private List<InventoryItem> inventory;
        private List<WorkEntry> workEntries;

        public List<ServiceItem> getServices() { return services; }
        public void setServices(List<ServiceItem> services) { this.services = services; }
        public List<InventoryItem> getInventory() { return inventory; }
        public void setInventory(List<InventoryItem> inventory) { this.inventory = inventory; }
        public List<WorkEntry> getWorkEntries() { return workEntries; }
        public void setWorkEntries(List<WorkEntry> workEntries) { this.workEntries = workEntries; }
    }
}
