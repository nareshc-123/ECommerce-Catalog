import React, { useEffect, useState } from 'react';
import api from '../api/axiosConfig';

const AdminPage = () => {
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState({ name: '', description: '', price: '' });
    const [editingId, setEditingId] = useState(null); // Null = Create Mode, ID = Edit Mode

    useEffect(() => {
        fetchProducts();
    }, []);

    // 1. READ
    const fetchProducts = async () => {
        try {
            const res = await api.get('/products');
            setProducts(res.data);
        } catch (err) {
            console.error("Error fetching products", err);
        }
    };

    // Handle Input Change
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // 2. CREATE & 3. UPDATE
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                // Update Logic
                await api.put(`/products/${editingId}`, formData);
                alert('Product Updated!');
            } else {
                // Create Logic
                await api.post('/products', formData);
                // Optional: Add initial stock (Inventory) for the new product
                // Note: In a real app, you'd get the ID from response and call inventory api
                alert('Product Created!');
            }
            
            setFormData({ name: '', description: '', price: '' });
            setEditingId(null);
            fetchProducts(); // Refresh list
        } catch (err) {
            alert('Operation failed');
        }
    };

    // 4. DELETE
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this product?")) return;
        try {
            await api.delete(`/products/${id}`);
            alert('Product Deleted');
            fetchProducts();
        } catch (err) {
            alert('Delete failed');
        }
    };

    // Load Data into Form for Editing
    const handleEdit = (product) => {
        setFormData({ 
            name: product.name, 
            description: product.description, 
            price: product.price 
        });
        setEditingId(product.productId);
    };

    return (
        <div style={{ padding: '20px' }}>
            <h2>Admin Dashboard</h2>

            {/* Form Section */}
            <div style={{ background: '#f4f4f4', padding: '15px', marginBottom: '20px', borderRadius: '5px' }}>
                <h3>{editingId ? 'Edit Product' : 'Add New Product'}</h3>
                <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px' }}>
                    <input name="name" placeholder="Name" value={formData.name} onChange={handleChange} required />
                    <input name="description" placeholder="Description" value={formData.description} onChange={handleChange} required />
                    <input name="price" type="number" placeholder="Price" value={formData.price} onChange={handleChange} required />
                    <button type="submit" style={{ background: editingId ? 'orange' : 'green', color: 'white' }}>
                        {editingId ? 'Update' : 'Create'}
                    </button>
                    {editingId && (
                        <button type="button" onClick={() => { setEditingId(null); setFormData({ name: '', description: '', price: '' }); }}>
                            Cancel
                        </button>
                    )}
                </form>
            </div>

            {/* List Section */}
            <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Price</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {products.map(p => (
                        <tr key={p.productId}>
                            <td>{p.productId}</td>
                            <td>{p.name}</td>
                            <td>{p.description}</td>
                            <td>${p.price}</td>
                            <td>
                                <button onClick={() => handleEdit(p)} style={{ marginRight: '5px', background: 'blue', color: 'white' }}>Edit</button>
                                <button onClick={() => handleDelete(p.productId)} style={{ background: 'red', color: 'white' }}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AdminPage;