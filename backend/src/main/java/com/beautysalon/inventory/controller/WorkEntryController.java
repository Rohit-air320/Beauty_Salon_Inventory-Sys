package com.beautysalon.inventory.controller;

import com.beautysalon.inventory.dto.WorkEntryRequest;
import com.beautysalon.inventory.entity.WorkEntry;
import com.beautysalon.inventory.service.WorkEntryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/work-entries")
@RequiredArgsConstructor
public class WorkEntryController {

    private final WorkEntryService service;

    @GetMapping
    public List<WorkEntry> getAll(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        if (start != null && end != null) {
            return service.getByDateRange(start, end);
        }
        return service.getAll();
    }

    @GetMapping("/{id}")
    public WorkEntry getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WorkEntry create(@Valid @RequestBody WorkEntryRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public WorkEntry update(@PathVariable Long id, @Valid @RequestBody WorkEntryRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
