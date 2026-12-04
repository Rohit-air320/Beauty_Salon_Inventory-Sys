package com.beautysalon.inventory.repository;

import com.beautysalon.inventory.entity.WorkEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface WorkEntryRepository extends JpaRepository<WorkEntry, Long> {
    List<WorkEntry> findByDateBetweenOrderByDateDesc(LocalDate start, LocalDate end);
    List<WorkEntry> findAllByOrderByDateDesc();
}
