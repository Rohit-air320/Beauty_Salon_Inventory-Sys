package com.beautysalon.inventory.service;

import com.beautysalon.inventory.dto.ExpenseRequest;
import com.beautysalon.inventory.entity.Expense;
import com.beautysalon.inventory.exception.ResourceNotFoundException;
import com.beautysalon.inventory.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository repository;

    public List<Expense> getAll() {
        return repository.findAllByOrderByDateDesc();
    }

    public List<Expense> getByDateRange(LocalDate start, LocalDate end) {
        return repository.findByDateBetweenOrderByDateDesc(start, end);
    }

    public Expense getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id " + id));
    }

    public Expense create(ExpenseRequest request) {
        Expense expense = Expense.builder()
                .date(request.getDate())
                .category(request.getCategory())
                .description(request.getDescription())
                .amount(request.getAmount())
                .build();
        return repository.save(expense);
    }

    public Expense update(Long id, ExpenseRequest request) {
        Expense existing = getById(id);
        existing.setDate(request.getDate());
        existing.setCategory(request.getCategory());
        existing.setDescription(request.getDescription());
        existing.setAmount(request.getAmount());
        return repository.save(existing);
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Expense not found with id " + id);
        }
        repository.deleteById(id);
    }
}
