# Role-Based Access Control (RBAC) Analysis

## Summary
❌ **Role-Based Access Control is NOT properly implemented in this project**

While the project has basic authentication (JWT tokens), it lacks a complete RBAC system. Users are authenticated but not authorized based on roles.

---

## Current State

### ✅ What IS Implemented

#### 1. **Authentication (JWT-based)**
- Auth Service generates JWT tokens upon login
- API Gateway validates JWT tokens on incoming requests
- Microservices verify JWT tokens via `JwtAuthFilter`
- Tokens stored in `localStorage` on frontend

**Files:**
- [auth-service/src/main/java/com/ecommerce/auth/service/AuthService.java](auth-service/src/main/java/com/ecommerce/auth/service/AuthService.java) - Generates JWT tokens
- [api-gateway/src/main/java/com/ecommerce/gateway/filter/AuthenticationFilter.java](api-gateway/src/main/java/com/ecommerce/gateway/filter/AuthenticationFilter.java) - Validates tokens

#### 2. **Basic Route Protection**
- Frontend: `ProtectedRoute` wrapper checks if token exists before allowing access to routes
- Backend: `@authenticated()` authorization rules on protected endpoints

**Files:**
- [frontend/src/App.jsx](frontend/src/App.jsx) - ProtectedRoute component
- Microservices SecurityConfig files

#### 3. **User Authentication Infrastructure**
- `UserCredential` entity stores username, email, password
- `CustomUserDetailsService` loads user details from database
- `CustomUserDetails` implements Spring Security UserDetails interface

**Files:**
- [auth-service/src/main/java/com/ecommerce/auth/entity/UserCredential.java](auth-service/src/main/java/com/ecommerce/auth/entity/UserCredential.java)
- [auth-service/src/main/java/com/ecommerce/auth/config/CustomUserDetails.java](auth-service/src/main/java/com/ecommerce/auth/config/CustomUserDetails.java)

---

### ❌ What IS NOT Implemented

#### 1. **No Role/Authority Column in User Entity**
```java
// Current UserCredential entity (INCOMPLETE)
@Entity
public class UserCredential {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String name;
    private String email;
    private String password;
    // ❌ NO ROLE OR AUTHORITY FIELD
}
```

**Issue:** Cannot distinguish between regular users and admins.

#### 2. **Empty Authorities in CustomUserDetails**
```java
// In CustomUserDetails.java
@Override
public Collection<? extends GrantedAuthority> getAuthorities() { 
    return Collections.emptyList();  // ❌ Always returns EMPTY!
}
```

**Issue:** Spring Security cannot check roles because authorities are always empty.

#### 3. **No Role Information in JWT Token**
Auth Service generates tokens without embedding role information:
```java
// In AuthService.java
public String generateToken(String username) {
    Map<String, Object> claims = new HashMap<>();  // ❌ No roles added here
    return createToken(claims, username);
}
```

**Issue:** Even if roles existed, they wouldn't be included in the token.

#### 4. **No Role-Based Endpoint Authorization**
Backend endpoints only check if user is authenticated, not their role:
```java
// Example from SecurityConfig files
.authorizeHttpRequests(auth -> auth
    .requestMatchers("/admin/**").authenticated()  // ❌ Only checks authentication
    .anyRequest().permitAll()
)
```

**Should be:**
```java
.requestMatchers("/admin/**").hasRole("ADMIN")  // ✅ Check role
```

#### 5. **Frontend Shows Admin Link to ALL Users**
```jsx
// In Navbar.jsx - Line 31-32
{/* Ideally, check roles here before showing Admin */}
<Link to="/admin" style={styles.link}>Admin</Link>  // ❌ Shows to everyone
```

**Issue:** All authenticated users see the Admin link, regardless of actual permissions.

#### 6. **No Frontend Role Checking**
`ProtectedRoute` only checks if token exists, not the user's role:
```jsx
// In App.jsx
const ProtectedRoute = ({ children }) => {
    const isAuthenticated = !!localStorage.getItem('token');  // ❌ Only checks auth
    return isAuthenticated ? children : <Navigate to="/login" replace />;
};
```

**Issue:** Cannot conditionally render routes based on roles.

#### 7. **No Admin Page Access Control**
`AdminPage` is accessible to any authenticated user:
```jsx
<Route path="/admin" element={
    <ProtectedRoute>
        <AdminPage />
    </ProtectedRoute>
} />
```

**Issue:** Users can manually access `/admin` route and perform admin operations.

---

## Security Issues & Risks

### 🔴 **Critical Vulnerabilities**

1. **Privilege Escalation**
   - Any authenticated user can access `/admin` endpoint
   - Any authenticated user can perform product CRUD operations
   - No server-side validation of user role for admin operations

2. **Frontend Security is Bypassed**
   - Frontend role checks are missing, but frontend is NOT a security boundary
   - Malicious user can open browser console and navigate to admin routes

3. **No Audit Trail**
   - Cannot track which user performed admin actions
   - No role information logged in JWT tokens

---

## Implementation Gaps Summary

| Feature | Status | Details |
|---------|--------|---------|
| User Authentication | ✅ Implemented | JWT tokens, login/register |
| User Roles in Database | ❌ Missing | No role column in UserCredential |
| Role Extraction in Spring Security | ❌ Missing | Empty getAuthorities() |
| Role Claims in JWT | ❌ Missing | Roles not added to token |
| Backend Role Authorization | ❌ Missing | No @PreAuthorize, hasRole checks |
| Frontend Role Display | ❌ Missing | Admin link shown to everyone |
| Frontend Role-Based Routing | ❌ Missing | ProtectedRoute ignores roles |
| Admin Endpoint Protection | ❌ Missing | No role validation on API calls |

---

## Recommendations to Implement RBAC

### Phase 1: Backend Setup

1. **Add Role Field to UserCredential Entity**
   ```java
   @Entity
   public class UserCredential {
       // ... existing fields ...
       
       @Enumerated(EnumType.STRING)
       private UserRole role;  // ADMIN, USER
   }
   
   public enum UserRole {
       USER,
       ADMIN
   }
   ```

2. **Update CustomUserDetails to Return Roles**
   ```java
   @Override
   public Collection<? extends GrantedAuthority> getAuthorities() {
       return List.of(new SimpleGrantedAuthority("ROLE_" + userCredential.getRole()));
   }
   ```

3. **Include Roles in JWT Token**
   ```java
   public String generateToken(String username) {
       UserCredential user = repository.findByName(username).orElseThrow();
       Map<String, Object> claims = new HashMap<>();
       claims.put("role", user.getRole().toString());
       return createToken(claims, username);
   }
   ```

4. **Add Role-Based Authorization to Endpoints**
   ```java
   @PostMapping("/products")
   @PreAuthorize("hasRole('ADMIN')")
   public ResponseEntity<Product> createProduct(@RequestBody Product product) {
       // Only admins can create products
   }
   ```

### Phase 2: Frontend Updates

1. **Extract Role from JWT Token**
   ```javascript
   function decodeToken(token) {
       const parts = token.split('.');
       const decoded = JSON.parse(atob(parts[1]));
       return decoded.role;
   }
   ```

2. **Create RoleBasedRoute Component**
   ```jsx
   const RoleBasedRoute = ({ children, requiredRole }) => {
       const token = localStorage.getItem('token');
       const role = decodeToken(token);
       
       if (role !== requiredRole) {
           return <Navigate to="/unauthorized" replace />;
       }
       return children;
   };
   ```

3. **Conditionally Render Admin Link in Navbar**
   ```jsx
   const role = decodeToken(localStorage.getItem('token'));
   {role === 'ADMIN' && <Link to="/admin">Admin</Link>}
   ```

4. **Protect Admin Page Route**
   ```jsx
   <Route path="/admin" element={
       <RoleBasedRoute requiredRole="ADMIN">
           <AdminPage />
       </RoleBasedRoute>
   } />
   ```

---

## Files That Need Changes

### Backend
- `auth-service/src/main/java/com/ecommerce/auth/entity/UserCredential.java` - Add role field
- `auth-service/src/main/java/com/ecommerce/auth/config/CustomUserDetails.java` - Return roles from getAuthorities()
- `auth-service/src/main/java/com/ecommerce/auth/service/AuthService.java` - Include roles in JWT
- `auth-service/src/main/java/com/ecommerce/auth/controller/AuthController.java` - Optional: Return role in /me endpoint
- Microservice controllers (product, order, inventory, etc.) - Add @PreAuthorize annotations
- Migration script - Add role column to database

### Frontend
- `frontend/src/App.jsx` - Create RoleBasedRoute component, update routes
- `frontend/src/components/Navbar.jsx` - Show admin link conditionally
- `frontend/src/pages/AdminPage.jsx` - Add role check or RoleBasedRoute wrapper
- `frontend/src/api/axiosConfig.js` - Optional: Add role info to request headers

---

## Priority Order

1. **High Priority** - Add role field to UserCredential and database
2. **High Priority** - Update CustomUserDetails getAuthorities() method
3. **High Priority** - Add roles to JWT token
4. **High Priority** - Add @PreAuthorize annotations to admin endpoints
5. **Medium Priority** - Add frontend role-based routing
6. **Medium Priority** - Conditionally show admin UI elements

---

## Testing Checklist

After implementation:
- [ ] Regular user cannot create products
- [ ] Admin can create products
- [ ] Regular user cannot access `/admin` endpoint
- [ ] Token decoded on frontend shows user role
- [ ] Admin link visible only to admin users
- [ ] Attempting to access admin routes as regular user shows error
- [ ] Role information appears in logs and JWT token
