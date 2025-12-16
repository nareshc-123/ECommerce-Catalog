package com.ecommerce.auth.controller;

import com.ecommerce.auth.dto.UserDTO; // Make sure to create this class (code below)
import com.ecommerce.auth.entity.UserCredential;
import com.ecommerce.auth.service.AuthService;

import java.security.Principal;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "http://localhost:5173") // Ensure this matches your Vite frontend port
public class AuthController {

    @Autowired
    private AuthService service;

    @Autowired
    private AuthenticationManager authenticationManager;

    @PostMapping("/register")
    public String addNewUser(@RequestBody UserCredential user) {
        return service.saveUser(user);
    }

    @PostMapping("/login")
    public String getToken(@RequestBody UserCredential user) {
        Authentication authenticate = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(user.getName(), user.getPassword()));
        if (authenticate.isAuthenticated()) {
            return service.generateToken(user.getName());
        } else {
            throw new RuntimeException("Invalid Access");
        }
    }

    @GetMapping("/me")
    public ResponseEntity<UserDTO> getCurrentUser(Principal principal) {
        // 1. principal.getName() gets the username from the JWT token
        String username = principal.getName();

        // 2. Fetch the full user details from the database
        // NOTE: You must implement findByName in your AuthService
        UserCredential user = service.findByName(username); 
        
        // 3. Convert Entity to DTO (Data Transfer Object) to hide password
        UserDTO userDTO = new UserDTO();
        userDTO.setId(user.getId());
        userDTO.setName(user.getName());
        userDTO.setEmail(user.getEmail());
        
        return ResponseEntity.ok(userDTO);
    }
}