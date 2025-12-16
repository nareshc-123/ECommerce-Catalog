import React from 'react';
import { useCart } from '../context/CartContext';
import api from '../api/axiosConfig';
import { useNavigate } from 'react-router-dom';

const Cart = () => {
    const { cart, removeFromCart, clearCart, cartTotal } = useCart();
    const navigate = useNavigate();

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        
        try {
            // Depending on your Order Service logic, you might send the whole list
            // Or loop through. Assuming your backend accepts a list of items:
            const orderRequest = {
                items: cart.map(item => ({
                    productId: item.productId,
                    quantity: item.quantity
                }))
            };

            await api.post('/orders', orderRequest);
            alert('Order Placed Successfully!');
            clearCart();
            navigate('/orders'); // Redirect to order history
        } catch (err) {
            console.error(err);
            alert('Checkout Failed.');
        }
    };

    if (cart.length === 0) return <h2>Your Cart is Empty</h2>;

    return (
        <div style={{ padding: '20px' }}>
            <h2>Shopping Cart</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse' }} border="1">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Qty</th>
                        <th>Total</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {cart.map(item => (
                        <tr key={item.productId}>
                            <td>{item.name}</td>
                            <td>${item.price}</td>
                            <td>{item.quantity}</td>
                            <td>${(item.price * item.quantity).toFixed(2)}</td>
                            <td>
                                <button onClick={() => removeFromCart(item.productId)} style={{background:'red', color:'white'}}>Remove</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <h3>Total: ${cartTotal.toFixed(2)}</h3>
            <button onClick={handleCheckout} style={{ padding: '10px 20px', background: 'green', color: 'white' }}>
                Checkout
            </button>
        </div>
    );
};

export default Cart;