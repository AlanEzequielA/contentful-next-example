'use client';

import React, { useState } from 'react';
import { Product } from '@/core/domain/entities/Product';
import { ProductCard } from '@/infrastructure/ui/components/product/shared/ProductCard';
import styles from './LoadMoreButton.module.css';

interface LoadMoreButtonProps {
    initialProducts: Product[];
    currentPage: number;
    totalPages: number;
    totalHits: number;
    categoryPath: string;
    searchQuery: string;
    selectedFacets: Array<{ key: string; value: string }>;
    currentSort?: string;
}

export const LoadMoreButton: React.FC<LoadMoreButtonProps> = ({
    initialProducts,
    currentPage,
    totalPages,
    totalHits,
    categoryPath,
    searchQuery,
    selectedFacets,
    currentSort,
}) => {
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [page, setPage] = useState(currentPage);
    const [isLoading, setIsLoading] = useState(false);

    // Reset products when initialProducts changes (e.g. when sorting changes)
    React.useEffect(() => {
        setProducts(initialProducts);
        setPage(currentPage);
    }, [initialProducts, currentPage]);

    const hasMore = page < totalPages - 1;

    const handleLoadMore = async () => {
        if (isLoading || !hasMore) return;

        setIsLoading(true);
        const nextPage = page + 1;

        try {
            // Construir URL de la API con los mismos parámetros
            const params = new URLSearchParams();

            // Agregar categoría si existe
            if (categoryPath) {
                params.set('category', categoryPath);
            }

            // Agregar búsqueda si existe
            if (searchQuery) {
                params.set('q', searchQuery);
            }

            // Agregar ordenamiento si existe
            if (currentSort) {
                params.set('sort', currentSort);
            }

            // Agregar página
            params.set('page', nextPage.toString());

            // Agregar facets seleccionados
            const facetGroups: { [key: string]: string[] } = {};
            selectedFacets.forEach(facet => {
                if (!facetGroups[facet.key]) {
                    facetGroups[facet.key] = [];
                }
                facetGroups[facet.key].push(facet.value);
            });

            Object.entries(facetGroups).forEach(([key, values]) => {
                params.set(`facet_${key}`, values.join(','));
            });

            const apiUrl = `/api/products/search?${params.toString()}`;

            const response = await fetch(apiUrl);
            const data = await response.json();

            if (data.hits && data.hits.length > 0) {
                // Agregar nuevos productos a los existentes
                setProducts(prev => [...prev, ...data.hits]);
                setPage(nextPage);
            }
        } catch (error) {
            console.error('Error loading more products:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <div className={styles.productGrid}>
                {products.map((product) => (
                    <ProductCard key={`${product.id}-${product.slug}`} product={product} />
                ))}
            </div>

            {hasMore && (
                <div className={styles.loadMoreContainer}>
                    <button
                        className={styles.loadMoreBtn}
                        onClick={handleLoadMore}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Cargando...' : '+ Ver más'}
                    </button>
                    <p className={styles.loadMoreInfo}>
                        Mostrando {products.length} de {totalHits} productos
                    </p>
                </div>
            )}
        </>
    );
};
