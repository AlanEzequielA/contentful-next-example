'use client';

import React, { useState } from 'react';
import { Product } from '../../../../core/domain/entities/Product';
import { useCart } from '../../context/CartContext';

interface AddToCartButtonProps {
    product: Product;
}

export const AddToCartButton: React.FC<AddToCartButtonProps> = ({ product }) => {
    const { addToCart } = useCart();
    const [isAdding, setIsAdding] = useState(false);

    const handleAddToCart = async () => {
        setIsAdding(true);
        await addToCart(product, 1);

        // Simulate a small delay for feedback
        setTimeout(() => {
            setIsAdding(false);
            alert('Product added to cart!');
        }, 500);
    };

    return (
        <button
            className="add-to-cart-btn"
            onClick={handleAddToCart}
            disabled={isAdding}
        >
            {isAdding ? 'Adding...' : 'Add to Cart'}
        </button>
    );
};
