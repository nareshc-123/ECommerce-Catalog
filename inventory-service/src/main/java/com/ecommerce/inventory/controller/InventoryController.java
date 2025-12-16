package com.ecommerce.inventory.controller;

import com.ecommerce.inventory.entity.Inventory;
import com.ecommerce.inventory.repository.InventoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/inventory")
public class InventoryController {

    @Autowired
    private InventoryRepository repository;

    @GetMapping
    public List<Inventory> getAllInventory() {
        return repository.findAll();
    }

    @GetMapping("/{productId}")
    public Inventory getInventory(@PathVariable("productId") Long productId) {
        return repository.findByProductId(productId)
                .orElse(new Inventory(productId, 0));
    }

    @PostMapping
    public Inventory addInventory(@RequestBody Inventory inventory) {
        Optional<Inventory> existing = repository.findByProductId(inventory.getProductId());
        if (existing.isPresent()) {
            Inventory inv = existing.get();
            inv.setQuantity(inv.getQuantity() + inventory.getQuantity());
            return repository.save(inv);
        }
        return repository.save(inventory);
    }

    // --- FIX IS HERE: Added ("productId") and ("quantity") ---
    @PostMapping("/reduce")
    public boolean reduceStock(@RequestParam("productId") Long productId, 
                               @RequestParam("quantity") int quantity) {
        
        Optional<Inventory> inventoryOpt = repository.findByProductId(productId);
        
        if (inventoryOpt.isPresent()) {
            Inventory inv = inventoryOpt.get();
            // Check if enough stock exists
            if (inv.getQuantity() >= quantity) {
                inv.setQuantity(inv.getQuantity() - quantity);
                repository.save(inv);
                return true;
            }
        }
        return false;
    }
}