package com.ecommerce.review.controller;

import com.ecommerce.review.entity.Review;
import com.ecommerce.review.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/reviews")
public class ReviewController {
    @Autowired
    private ReviewRepository repository;

    // Fixed: Added ("productId")
    @GetMapping("/product/{productId}")
    public List<Review> getReviews(@PathVariable("productId") Long productId) {
        return repository.findByProductId(productId);
    }

    // Fixed: Added ("productId")
    @GetMapping("/average/{productId}")
    public Double getAverage(@PathVariable("productId") Long productId) {
        List<Review> reviews = repository.findByProductId(productId);
        // Handle case where no reviews exist
        return reviews.stream().mapToInt(Review::getRating).average().orElse(0.0);
    }

    @PostMapping
    public Review addReview(@RequestBody Review review) {
        return repository.save(review);
    }
}