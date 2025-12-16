package com.ecommerce.product.service;

import com.ecommerce.product.client.InventoryClient;
import com.ecommerce.product.client.ReviewClient;
import com.ecommerce.product.dto.ProductDTO;
import com.ecommerce.product.entity.Product;
import com.ecommerce.product.repository.ProductRepository;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductService {
    @Autowired private ProductRepository repository;
    @Autowired private InventoryClient inventoryClient;
    @Autowired private ReviewClient reviewClient;

    public Product save(Product p) { return repository.save(p); }

    public List<ProductDTO> getAllProducts() {
        return repository.findAll().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public ProductDTO getProduct(Long id) {
        Product product = repository.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));
        return mapToDTO(product);
    }

    private ProductDTO mapToDTO(Product product) {
        ProductDTO dto = new ProductDTO();
        dto.setProductId(product.getId());
        dto.setName(product.getName());
        dto.setDescription(product.getDescription());
        dto.setPrice(product.getPrice());
        
        // Resilience: Fallback if services are down
        dto.setStockQuantity(getStockFallback(product.getId()));
        dto.setAverageRating(getRatingFallback(product.getId()));
        
        return dto;
    }

    @CircuitBreaker(name = "inventory", fallbackMethod = "fallbackStock")
    public Integer getStockFallback(Long id) {
        return inventoryClient.getInventory(id).getQuantity();
    }
    public Integer fallbackStock(Long id, Throwable t) { return 0; } // Default 0 if down

    @CircuitBreaker(name = "review", fallbackMethod = "fallbackRating")
    public Double getRatingFallback(Long id) {
        return reviewClient.getAverageRating(id);
    }
    // Update Product
    public Product updateProduct(Long id, Product productDetails) {
        Product product = repository.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));
        product.setName(productDetails.getName());
        product.setDescription(productDetails.getDescription());
        product.setPrice(productDetails.getPrice());
        return repository.save(product);
    }

    // Delete Product
    public void deleteProduct(Long id) {
        repository.deleteById(id);
    }
    public Double fallbackRating(Long id, Throwable t) { return 0.0; } // Default 0 if down
}
