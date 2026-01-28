'use client';

import React from 'react';
import styles from './SearchProductsSection.module.css';
import { LandingPageSection } from '@/core/domain/content/LandingPage';
import { useSearchProducts } from '../../../hooks/useSearchProducts';
import { ProductGrid } from '@/infrastructure/ui/components/product/shared/ProductGrid';

export const SearchProductsSection: React.FC<{ section: LandingPageSection }> = ({ section }) => {
    const { searchProducts } = section;

    const { products, loading, error } = useSearchProducts({
        queryField: searchProducts?.queryField,
        maxItemsPerPage: searchProducts?.maxItemsPerPage || 12,
        enabled: !!searchProducts?.queryField,
    });

    if (!searchProducts) return null;

    return (
        <section className={styles.searchSection}>
            {searchProducts.title && (
                <h2 className={styles.title}>{searchProducts.title}</h2>
            )}

            {loading && (
                <div className={styles.loadingState}>
                    <p>Cargando productos...</p>
                </div>
            )}

            {error && (
                <div className={styles.errorState}>
                    <p>{error}</p>
                </div>
            )}

            {!loading && !error && products.length > 0 && (
                <div className={styles.productsContainer}>
                    <ProductGrid products={searchProducts.slider ? products.slice(0, searchProducts.maxItemsPerPage) : products} />
                </div>
            )}

            {!loading && !error && products.length === 0 && (
                <div className={styles.emptyState}>
                    <p>No se encontraron productos</p>
                </div>
            )}

            {searchProducts.redirect && products.length > 0 && (
                <div className={styles.redirectContainer}>
                    <a
                        href={searchProducts.redirect.desktopUrl || '#'}
                        className={styles.redirectButton}
                        style={{
                            backgroundColor: searchProducts.redirect.style?.backgroundColor || '#007bff',
                            color: searchProducts.redirect.style?.textColor || '#fff',
                        }}
                    >
                        {searchProducts.redirect.actionText || 'Ver todos'}
                    </a>
                </div>
            )}
        </section>
    );
};

export default SearchProductsSection;
