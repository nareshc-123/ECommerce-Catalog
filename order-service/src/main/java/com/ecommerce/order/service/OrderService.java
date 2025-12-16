package com.ecommerce.order.service;

import com.ecommerce.order.client.InventoryClient;
import com.ecommerce.order.entity.Order;
import com.ecommerce.order.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;

@Service
public class OrderService {
    @Autowired private OrderRepository repository;
    @Autowired private InventoryClient inventoryClient;

    @Transactional
    public Order placeOrder(Order order) {
        // 1. Validate and Reduce Stock
        boolean success = inventoryClient.reduceStock(order.getProductId(), order.getQuantity());
        if (!success) {
            throw new RuntimeException("Order Failed: Insufficient Stock or Inventory Service Down");
        }
        // 2. Save Order
        order.setOrderDate(LocalDateTime.now());
        order.setStatus("CONFIRMED");
        return repository.save(order);
    }
}