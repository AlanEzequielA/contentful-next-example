import React from 'react';
import { Product } from '@/core/domain/entities/Product';
import { ProductCard } from '../ProductCard';
import styles from './ProductGrid.module.css';

interface ProductGridProps {
    products: Product[];
}

export const ProductGrid: React.FC<ProductGridProps> = ({ products }) => {
    if (products.length === 0) {
        return (
            <div className={styles.emptyState}>
                <p>No products found</p>
            </div>
        );
    }

    return (
        <div className={styles.productGrid}>
            {products.map((product) => (
                <ProductCard key={product.id} product={product} />
            ))}
        </div>
    );
};
