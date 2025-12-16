import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axiosConfig';

const ProductDetail = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);

    useEffect(() => {
        // Fetch Product Details
        api.get(`/products/${id}`).then(res => setProduct(res.data));
        // Fetch Reviews (Directly from Review Service via Gateway)
        api.get(`/reviews/product/${id}`).then(res => setReviews(res.data));
    }, [id]);

    if (!product) return <div>Loading...</div>;

    return (
        <div style={{ padding: '20px' }}>
            <h1>{product.name}</h1>
            <p>{product.description}</p>
            <h3>Price: ${product.price}</h3>
            <p>Stock Available: {product.stockQuantity}</p>
            <p>Rating: {product.averageRating} / 5</p>

            <hr />
            <h3>Customer Reviews</h3>
            {reviews.length === 0 ? <p>No reviews yet.</p> : (
                <ul>
                    {reviews.map((r, index) => (
                        <li key={index}>
                            <strong>Rating: {r.rating}/5</strong> - {r.comment}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default ProductDetail;