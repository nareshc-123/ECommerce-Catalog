import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    // Check if user is logged in
    const token = localStorage.getItem('token');

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
        window.location.reload(); // Refresh to update Navbar
    };

    return (
        <nav style={styles.nav}>
            <Link to="/" style={{ textDecoration: 'none' }}>
                <h1 style={{ color: 'white', margin: 0 }}>MicroShop</h1>
            </Link>
            
            <div style={{ display: 'flex', alignItems: 'center' }}>
                {token ? (
                    // --- LINKS FOR LOGGED IN USERS ---
                    <>
                        <Link to="/" style={styles.link}>Catalog</Link>
                        
                        <Link to="/dashboard" style={styles.link}>My Dashboard</Link>
                        
                        <Link to="/cart" style={styles.link}>Cart</Link>

                        {/* Ideally, check roles here before showing Admin */}
                        <Link to="/admin" style={styles.link}>Admin</Link> 
                        
                        <button onClick={handleLogout} style={styles.btn}>Logout</button>
                    </>
                ) : (
                    // --- LINKS FOR GUESTS ---
                    <>
                        <Link to="/login" style={styles.link}>Login</Link>
                        <Link to="/register" style={styles.link}>Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

const styles = {
    nav: { 
        display: 'flex', 
        justifyContent: 'space-between', 
        padding: '1rem', 
        background: '#333', 
        alignItems: 'center',
        marginBottom: '20px'
    },
    link: { 
        color: 'white', 
        marginRight: '20px', 
        textDecoration: 'none',
        fontWeight: 'bold',
        fontSize: '16px'
    },
    btn: { 
        background: '#dc3545', 
        color: 'white', 
        border: 'none', 
        padding: '8px 15px', 
        cursor: 'pointer',
        borderRadius: '4px'
    }
};

export default Navbar;