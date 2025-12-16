import React, { useEffect, useState } from 'react';
import api from '../api/axiosConfig';
import { useNavigate } from 'react-router-dom';

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = () => {
        api.get('/products')
            .then(res => {
                console.log("API Response:", res.data); // <--- DEBUG LOG
                if (Array.isArray(res.data)) {
                    setProducts(res.data);
                } else {
                    console.error("API did not return an array:", res.data);
                    setProducts([]); // Fallback to empty list to prevent crash
                }
            })
            .catch(err => {
                console.error("Error fetching products:", err);
                setProducts([]); // Fallback to empty list
            });
    };

    const buyNow = async (productId) => {
        try {
            await api.post('/orders', { productId, quantity: 1 });
            alert('Order Placed Successfully!');
            fetchProducts();
        } catch (err) {
            console.error(err);
            alert('Order Failed! ' + (err.response?.data?.message || 'Check console'));
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h2>Product Catalog</h2>
            
            {/* Show message if no products found */}
            {products.length === 0 && <p>No products available or Backend Error.</p>}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
                {products.map(p => (
                    <div key={p.productId} style={cardStyle}>
                        <h3>{p.name}</h3>
                        <p>{p.description}</p>
                        <p><strong>Price:</strong> ${p.price}</p>
                        <p style={{ color: p.stockQuantity > 0 ? 'green' : 'red' }}>
                            <strong>Stock:</strong> {p.stockQuantity}
                        </p>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => navigate(`/products/${p.productId}`)}>Details</button>
                            <button 
                                onClick={() => buyNow(p.productId)}
                                disabled={p.stockQuantity <= 0}
                                style={{ background: p.stockQuantity > 0 ? '#28a745' : '#ccc' }}
                            >
                                {p.stockQuantity > 0 ? 'Buy Now' : 'Out of Stock'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const cardStyle = {
    border: '1px solid #ddd',
    padding: '15px',
    borderRadius: '8px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
};

export default ProductList;