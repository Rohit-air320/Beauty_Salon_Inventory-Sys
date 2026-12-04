package com.beautysalon.inventory.service;

import com.beautysalon.inventory.dto.ServiceItemRequest;
import com.beautysalon.inventory.entity.ServiceItem;
import com.beautysalon.inventory.exception.ResourceNotFoundException;
import com.beautysalon.inventory.repository.ServiceItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceItemService {

    private final ServiceItemRepository repository;

    public List<ServiceItem> getAll() {
        return repository.findAll();
    }

    public ServiceItem getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service not found with id " + id));
    }

    public ServiceItem create(ServiceItemRequest request) {
        ServiceItem item = ServiceItem.builder()
                .name(request.getName())
                .price(request.getPrice())
                .description(request.getDescription())
                .build();
        return repository.save(item);
    }

    public ServiceItem update(Long id, ServiceItemRequest request) {
        ServiceItem existing = getById(id);
        if (request.getName() != null) existing.setName(request.getName());
        if (request.getPrice() != null) existing.setPrice(request.getPrice());
        if (request.getDescription() != null) existing.setDescription(request.getDescription());
        return repository.save(existing);
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Service not found with id " + id);
        }
        repository.deleteById(id);
    }
}
