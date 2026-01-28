'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { Product } from '@/core/domain/entities/Product';
import { formatMoney } from '@/core/domain/value-objects/Money';
import { useCart } from '@/infrastructure/ui/context/CartContext';
import styles from './ProductCard.module.css';

interface ProductCardProps {
    product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
    const [quantity, setQuantity] = useState(1);
    const { addToCart } = useCart();

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault(); // Prevent navigation
        addToCart(product, quantity);
    };

    const incrementQuantity = (e: React.MouseEvent) => {
        e.preventDefault();
        setQuantity(prev => prev + 1);
    };

    const decrementQuantity = (e: React.MouseEvent) => {
        e.preventDefault();
        if (quantity > 1) {
            setQuantity(prev => prev - 1);
        }
    };

    return (
        <Link href={`/${product.slug}/p`} className={styles.productCard}>
            <div className={styles.productImage}>
                <Image
                    src={product.images[0] || 'https://placehold.co/200x200?text=No+Image'}
                    alt={product.name}
                    width={200}
                    height={200}
                    style={{ objectFit: 'contain' }}
                />
            </div>
            <div className={styles.productInfo}>
                <h3>{product.name}</h3>
                <p className={styles.productBrand}>{product.category.name}</p>
                <p className={styles.productPrice}>{formatMoney(product.price)}</p>

                <div className={styles.productActions}>
                    <div className={styles.quantitySelector}>
                        <button onClick={decrementQuantity} disabled={quantity <= 1}>
                            −
                        </button>
                        <span>{quantity} Pz</span>
                        <button onClick={incrementQuantity}>
                            +
                        </button>
                    </div>
                    <button className={styles.addToCartBtnCard} onClick={handleAddToCart}>
                        Agregar 🛒
                    </button>
                </div>
            </div>
        </Link>
    );
};
