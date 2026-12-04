package com.beautysalon.inventory.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "work_entries")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate date;

    @Column(name = "total_amount", nullable = false)
    private Double totalAmount;

    @Column(length = 1000)
    private String notes;

    @Column(name = "payment_method")
    @Builder.Default
    private String paymentMethod = "CASH";

    @OneToMany(mappedBy = "workEntry", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    @Builder.Default
    private List<WorkEntryLineItem> lineItems = new ArrayList<>();
}
