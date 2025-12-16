import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';

const UserDashboard = () => {
    const [activeTab, setActiveTab] = useState('profile');
    const [user, setUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            // 1. Get User Details
            const userRes = await api.get('/auth/me'); 
            setUser(userRes.data);

            // 2. Get Order History
            const orderRes = await api.get('/orders/my-orders');
            setOrders(orderRes.data);
        } catch (err) {
            console.error("Error fetching dashboard data", err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading Dashboard...</div>;

    return (
        <div style={{ display: 'flex', minHeight: '80vh', gap: '20px', marginTop: '20px' }}>
            
            {/* --- SIDEBAR --- */}
            <div style={{ width: '200px', background: '#f4f4f4', padding: '20px', borderRadius: '8px' }}>
                <h3>Dashboard</h3>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                    <li 
                        style={{...menuItem, fontWeight: activeTab === 'profile' ? 'bold' : 'normal'}} 
                        onClick={() => setActiveTab('profile')}
                    >
                        My Profile
                    </li>
                    <li 
                        style={{...menuItem, fontWeight: activeTab === 'orders' ? 'bold' : 'normal'}} 
                        onClick={() => setActiveTab('orders')}
                    >
                        Order History
                    </li>
                </ul>
            </div>

            {/* --- CONTENT AREA --- */}
            <div style={{ flex: 1, padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
                
                {/* PROFILE TAB */}
                {activeTab === 'profile' && user && (
                    <div>
                        <h2>My Profile</h2>
                        <div style={{ marginBottom: '15px' }}>
                            <label><strong>Username:</strong></label>
                            <p>{user.name}</p>
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <label><strong>Email:</strong></label>
                            <p>{user.email}</p>
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <label><strong>Account ID:</strong></label>
                            <p>{user.id}</p>
                        </div>
                        <button style={{ background: '#333', color: 'white' }}>Edit Profile (Coming Soon)</button>
                    </div>
                )}

                {/* ORDERS TAB */}
                {activeTab === 'orders' && (
                    <div>
                        <h2>Order History</h2>
                        {orders.length === 0 ? <p>No orders found.</p> : (
                            <table style={{ width: '100%', borderCollapse: 'collapse' }} border="1">
                                <thead>
                                    <tr style={{ background: '#eee' }}>
                                        <th style={{ padding: '8px' }}>Order ID</th>
                                        <th style={{ padding: '8px' }}>Date</th>
                                        <th style={{ padding: '8px' }}>Status</th>
                                        <th style={{ padding: '8px' }}>Items</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map(order => (
                                        <tr key={order.id}>
                                            <td style={{ padding: '8px' }}>#{order.id}</td>
                                            <td style={{ padding: '8px' }}>{new Date(order.orderDate).toLocaleDateString()}</td>
                                            <td style={{ padding: '8px', color: getStatusColor(order.status) }}>
                                                {order.status}
                                            </td>
                                            <td style={{ padding: '8px' }}>
                                                {order.orderItems ? order.orderItems.length : 0} Items
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

// Styling Helper
const menuItem = {
    padding: '10px',
    cursor: 'pointer',
    borderBottom: '1px solid #ddd'
};

const getStatusColor = (status) => {
    switch(status) {
        case 'COMPLETED': return 'green';
        case 'PENDING': return 'orange';
        case 'CANCELLED': return 'red';
        default: return 'black';
    }
};

export default UserDashboard;