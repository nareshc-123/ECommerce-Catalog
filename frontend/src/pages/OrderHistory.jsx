import React, { useEffect, useState } from 'react';
import api from '../api/axiosConfig';

const OrderHistory = () => {
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        // Assumes your Order Service has an endpoint to get orders for the current user
        api.get('/orders/my-orders')
           .then(res => setOrders(res.data))
           .catch(err => console.error("Failed to fetch orders"));
    }, []);

    return (
        <div style={{ padding: '20px' }}>
            <h2>My Orders</h2>
            {orders.length === 0 ? <p>No past orders.</p> : (
                <div style={{ display: 'grid', gap: '20px' }}>
                    {orders.map(order => (
                        <div key={order.id} style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px' }}>
                            <h4>Order #{order.id}</h4>
                            <p>Status: <strong>{order.status}</strong></p>
                            <p>Date: {new Date(order.orderDate).toLocaleDateString()}</p>
                            {/* Assuming order has a list of items */}
                            <ul>
                                {order.orderItems && order.orderItems.map((item, idx) => (
                                    <li key={idx}>{item.productName} x {item.quantity}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default OrderHistory;