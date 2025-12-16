package com.ecommerce.product.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "INVENTORY-SERVICE")
public interface InventoryClient {
    @GetMapping("/inventory/{productId}")
    InventoryResponse getInventory(@PathVariable("productId") Long productId);

    // Manual Inner Class (No Lombok)
    class InventoryResponse {
        private Long productId;
        private int quantity;

        public InventoryResponse() {}
        public InventoryResponse(Long productId, int quantity) {
            this.productId = productId;
            this.quantity = quantity;
        }

        public Long getProductId() { return productId; }
        public void setProductId(Long productId) { this.productId = productId; }
        public int getQuantity() { return quantity; }
        public void setQuantity(int quantity) { this.quantity = quantity; }
    }
}