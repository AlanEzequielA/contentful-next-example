'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '../../context/CartContext';

export const CartIcon: React.FC = () => {
    const { cart } = useCart();
    const itemCount = cart?.totalItems || 0;

    return (
        <Link href="/cart" className="cart-icon">
            <span role="img" aria-label="cart">🛒</span>
            {itemCount > 0 && <span className="cart-count">{itemCount}</span>}
        </Link>
    );
};
