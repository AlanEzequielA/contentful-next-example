'use client';

import React, { useState, useMemo } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { searchSlugify } from '@/lib/utils/normalize';
import styles from './FilterSidebar.module.css';

interface FacetValue {
    value: string;
    label: string;
    count: number;
    selected?: boolean;
}

interface Facet {
    key: string;
    name: string;
    values: FacetValue[];
    type: 'TEXT' | 'NUMBER' | 'BOOLEAN';
}

interface FilterSidebarProps {
    facets: Facet[];
    currentCategory?: string; // Ruta completa de la categoría actual, ej: "bebidas" o "bebidas/agua-saborizada"
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
    facets,
    currentCategory
}) => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // Estado para controlar qué secciones están expandidas
    const [expandedFacets, setExpandedFacets] = useState<Record<string, boolean>>(() => {
        // Expandir category0 (Departamento) por defecto si estamos en una categoría
        const initialState: Record<string, boolean> = {};
        facets.forEach(f => {
            // Expandir category0 (Departamento) por defecto
            initialState[f.key] = f.key === 'category0';
        });
        return initialState;
    });

    // Calcular filtros seleccionados desde URL (memoizado)
    const selectedFilters = useMemo(() => {
        const filters: Record<string, Set<string>> = {};
        searchParams.forEach((value, key) => {
            if (key.startsWith('facet_')) {
                const facetKey = key.replace('facet_', '');
                filters[facetKey] = new Set(value.split(','));
            }
        });
        return filters;
    }, [searchParams]);

    const toggleFacet = (facetKey: string) => {
        setExpandedFacets(prev => ({
            ...prev,
            [facetKey]: !prev[facetKey]
        }));
    };

    const toggleFilter = (facetKey: string, value: string) => {
        // Si es un filtro de categoría (category0, category1, etc.), navegar a la ruta jerárquica
        if (facetKey.startsWith('category')) {
            handleCategoryNavigation(facetKey, value);
            return;
        }

        // Normalizar el valor para consistencia (igual que en el servidor)
        const normalizedValue = searchSlugify(value);

        // Construir nuevos filtros desde los searchParams actuales
        const newFilters: Record<string, Set<string>> = {};
        searchParams.forEach((paramValue, key) => {
            if (key.startsWith('facet_')) {
                const facetKey = key.replace('facet_', '');
                newFilters[facetKey] = new Set(paramValue.split(','));
            }
        });

        if (!newFilters[facetKey]) {
            newFilters[facetKey] = new Set();
        }

        if (newFilters[facetKey].has(normalizedValue)) {
            newFilters[facetKey].delete(normalizedValue);
            if (newFilters[facetKey].size === 0) {
                delete newFilters[facetKey];
            }
        } else {
            newFilters[facetKey].add(normalizedValue);
        }

        updateURL(newFilters);
    };

    const handleCategoryNavigation = (facetKey: string, value: string) => {
        // Normalizar el valor de categoría usando searchSlugify (igual que VTEX)
        const normalizedValue = searchSlugify(value);

        // Extraer el nivel de categoría (0, 1, 2, 3)
        const targetLevel = parseInt(facetKey.replace('category', ''));

        // Construir la nueva ruta basada en el nivel
        let newSegments: string[] = [];

        if (currentCategory) {
            // Obtener los segmentos actuales
            const currentSegments = currentCategory.split('/');

            // Para el nivel objetivo, usar solo los segmentos hasta ese nivel
            // y agregar el nuevo valor
            newSegments = currentSegments.slice(0, targetLevel);
            newSegments.push(normalizedValue);
        } else {
            // Si no hay categoría actual, iniciar con el nuevo valor
            newSegments = [normalizedValue];
        }

        const newPath = `/${newSegments.join('/')}/c`;

        // Preservar otros filtros (no categoría) en la URL
        const params = new URLSearchParams(searchParams.toString());

        // Remover filtros de categoría
        Array.from(params.keys())
            .filter(key => key.startsWith('facet_category'))
            .forEach(key => params.delete(key));

        params.delete('page');

        const queryString = params.toString();
        const finalURL = queryString ? `${newPath}?${queryString}` : newPath;

        router.push(finalURL);
    };

    const updateURL = (filters: Record<string, Set<string>>) => {
        const params = new URLSearchParams(searchParams.toString());

        // Remover todos los filtros anteriores
        Array.from(params.keys())
            .filter(key => key.startsWith('facet_'))
            .forEach(key => params.delete(key));

        // Agregar nuevos filtros
        Object.entries(filters).forEach(([key, values]) => {
            if (values.size > 0) {
                params.set(`facet_${key}`, Array.from(values).join(','));
            }
        });

        // Reset a página 0 cuando se filtra
        params.delete('page');

        const newURL = `${pathname}?${params.toString()}`;
        router.push(newURL);
    };

    const isSelected = (facetKey: string, value: string) => {
        // Para filtros de categoría, verificar si está en el path actual
        if (facetKey.startsWith('category') && currentCategory) {
            const normalizedValue = searchSlugify(value);

            return currentCategory.split('/').includes(normalizedValue);
        }

        // Para otros filtros, verificar en selectedFilters usando valor normalizado
        const normalizedValue = searchSlugify(value);
        return selectedFilters[facetKey]?.has(normalizedValue) || false;
    };

    return (
        <aside className={styles.filterSidebar}>
            <div className={styles.filterHeader}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <line x1="4" y1="6" x2="20" y2="6" strokeWidth="2" />
                    <line x1="4" y1="12" x2="20" y2="12" strokeWidth="2" />
                    <line x1="4" y1="18" x2="20" y2="18" strokeWidth="2" />
                    <circle cx="7" cy="6" r="2" fill="white" strokeWidth="2" />
                    <circle cx="17" cy="12" r="2" fill="white" strokeWidth="2" />
                    <circle cx="12" cy="18" r="2" fill="white" strokeWidth="2" />
                </svg>
                <h3>Filtrar por</h3>
            </div>



            {facets.map((facet) => (
                <div key={facet.key} className={styles.filterSection}>
                    <button
                        className={styles.filterSectionHeader}
                        onClick={() => toggleFacet(facet.key)}
                        aria-expanded={expandedFacets[facet.key]}
                    >
                        <span className={styles.filterSectionTitle}>• {facet.name}</span>
                        <svg
                            width="12"
                            height="12"
                            viewBox="0 0 12 12"
                            className={`${styles.chevron} ${expandedFacets[facet.key] ? styles.expanded : ''}`}
                        >
                            <path
                                d="M2 4L6 8L10 4"
                                stroke="currentColor"
                                strokeWidth="2"
                                fill="none"
                            />
                        </svg>
                    </button>

                    {expandedFacets[facet.key] && (
                        <ul className={styles.filterValues}>
                            {facet.values.map((value) => (
                                <li key={value.value}>
                                    <label className={styles.filterCheckbox}>
                                        <input
                                            type="checkbox"
                                            checked={isSelected(facet.key, value.label)}
                                            onChange={() => toggleFilter(facet.key, value.label)}
                                        />
                                        <span className={styles.filterLabel}>
                                            {value.label}
                                            <span className={styles.filterCount}>({value.count})</span>
                                        </span>
                                    </label>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            ))}
        </aside>
    );
};
