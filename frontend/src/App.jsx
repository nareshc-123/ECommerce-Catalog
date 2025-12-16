import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
// Ensure this file exists in your src/pages folder, or remove this line
import AdminPage from './pages/AdminPage';
import UserDashboard from './pages/UserDashboard'; 

// ✅ FIX 1: Create a Wrapper Component for protection
// This checks the token *every time* a user tries to access the route
const ProtectedRoute = ({ children }) => {
    const isAuthenticated = !!localStorage.getItem('token');
    return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
    return (
        // ✅ FIX 2: Add future flags to fix console warnings
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Navbar />
            <div className="container">
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* ✅ FIX 3: Use the ProtectedRoute wrapper */}
                    <Route path="/" element={
                        <ProtectedRoute>
                            <ProductList />
                        </ProtectedRoute>
                    } />

                    <Route path="/products/:id" element={
                        <ProtectedRoute>
                            <ProductDetail />
                        </ProtectedRoute>
                    } />

                    <Route path="/admin" element={
                        <ProtectedRoute>
                            <AdminPage />
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard" element={
                        <ProtectedRoute>
                            <UserDashboard />
                        </ProtectedRoute>
                    } />
                </Routes>
            </div>
        </Router>
    );
}

export default App;