/**
 * Utilidades para generar breadcrumbs de navegación
 */

import { toTitleCase } from '../../../lib/utils/normalize';

interface BreadcrumbItem {
    name: string;
    href: string;
}

interface SelectedFacet {
    key: string;
    value: string;
}

/**
 * Genera breadcrumbs basados en la ruta de categoría y filtros seleccionados
 * 
 * @param categorySegments - Array de segmentos de categoría (ej: ["bebidas", "refrescos"])
 * @param selectedFacets - Facets seleccionados (marca, búsqueda, etc.)
 * @returns Array de items de breadcrumb con nombre y href
 */
export function generateBreadcrumb(
    categorySegments: string[] = [],
    selectedFacets: SelectedFacet[] = []
): BreadcrumbItem[] {
    const breadcrumbs: BreadcrumbItem[] = [];

    // 1. Agregar categorías jerárquicas
    if (categorySegments.length > 0) {
        categorySegments.forEach((segment, index) => {
            const path = categorySegments.slice(0, index + 1).join('/');
            breadcrumbs.push({
                name: toTitleCase(segment),
                href: `/${path}/c`,
            });
        });
    }

    // 2. Agregar marca si está seleccionada (solo la primera)
    const marcas = selectedFacets.filter(
        e => e.key === 'brandName' || e.key === 'b'
    );
    if (marcas.length > 0) {
        const currentPath = categorySegments.length > 0
            ? `/${categorySegments.join('/')}/c`
            : '/';

        // Construir query params con la marca
        const params = new URLSearchParams();
        params.set('facet_brandName', marcas[0].value);

        breadcrumbs.push({
            name: toTitleCase(marcas[0].value),
            href: `${currentPath}?${params.toString()}`,
        });
    }

    // 3. Agregar búsqueda si existe
    const search = selectedFacets.filter(e => e.key === 'ft' || e.key === 'q');
    if (search.length > 0) {
        const currentPath = categorySegments.length > 0
            ? `/${categorySegments.join('/')}/c`
            : '/';

        const params = new URLSearchParams();
        params.set('q', search[0].value);

        breadcrumbs.push({
            name: `"${toTitleCase(search[0].value)}"`,
            href: `${currentPath}?${params.toString()}`,
        });
    }

    return breadcrumbs;
}

/**
 * Genera breadcrumbs desde los parámetros de la URL
 * Compatible con el formato actual de Next.js
 */
export function generateBreadcrumbFromParams(
    categorySegments: string[] = [],
    searchParams: Record<string, string | string[]> = {}
): BreadcrumbItem[] {
    const selectedFacets: SelectedFacet[] = [];

    // Extraer facets de los query params
    Object.entries(searchParams).forEach(([key, value]) => {
        if (key.startsWith('facet_')) {
            const facetKey = key.replace('facet_', '');
            const values = Array.isArray(value) ? value : [value];

            // Solo tomar el primer valor para el breadcrumb
            if (values.length > 0) {
                selectedFacets.push({
                    key: facetKey,
                    value: values[0].split(',')[0], // Primer valor si hay múltiples
                });
            }
        } else if (key === 'q' || key === 'ft') {
            selectedFacets.push({
                key: 'q',
                value: Array.isArray(value) ? value[0] : value,
            });
        }
    });

    return generateBreadcrumb(categorySegments, selectedFacets);
}
