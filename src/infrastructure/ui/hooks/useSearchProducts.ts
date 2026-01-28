'use client';

import { useState, useEffect } from 'react';
import { Product } from '@/core/domain/entities/Product';
import { searchProductsUseCase } from '@/infrastructure/di/container';

interface UseSearchProductsOptions {
    query?: string;
    queryField?: string;
    mapField?: string;
    hideUnavailableItems?: boolean;
    maxItemsPerPage?: number;
    slider?: boolean;
    enabled?: boolean; // Control when to trigger the search
}

interface UseSearchProductsResult {
    products: Product[];
    loading: boolean;
    error: string | null;
    totalHits: number;
}

export function useSearchProducts(options: UseSearchProductsOptions): UseSearchProductsResult {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [totalHits, setTotalHits] = useState(0);

    const {
        query = '',
        queryField = '',
        maxItemsPerPage = 12,
        enabled = true,
    } = options;

    useEffect(() => {
        // Only run if enabled and we have a query or queryField
        if (!enabled || (!query && !queryField)) {
            setProducts([]);
            setLoading(false);
            return;
        }

        const fetchProducts = async () => {
            setLoading(true);
            setError(null);

            try {
                // Use queryField if provided, otherwise use query
                const searchQuery = queryField || query;

                const result = await searchProductsUseCase.execute(searchQuery, {
                    hitsPerPage: maxItemsPerPage,
                    page: 0,
                });

                setProducts(result.hits);
                setTotalHits(result.totalHits);
            } catch (err) {
                console.error('❌ Error cargando productos:', err);
                setError('Error al cargar los productos');
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [query, queryField, maxItemsPerPage, enabled]);

    return {
        products,
        loading,
        error,
        totalHits,
    };
}
