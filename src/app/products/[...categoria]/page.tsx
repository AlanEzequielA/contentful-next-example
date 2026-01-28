import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { searchProductsUseCase, getAllFacetsUseCase } from '@/infrastructure/di/container';
import { FilterSidebar } from '@/infrastructure/ui/components/product/FilterSidebar';
import { LoadMoreButton } from '@/infrastructure/ui/components/product/LoadMoreButton';
import { ProductListTitle } from '@/infrastructure/ui/components/product/shared/ProductListTitle';
import { SortDropdown } from '@/infrastructure/ui/components/product/SortDropdown';
import { Breadcrumb } from '@/infrastructure/ui/components/product/shared/Breadcrumb';
import { generateCategoryMetadata } from '@/lib/seo/metadata';
import { validatePageNumber, validateSearchQuery } from '@/lib/validation/sanitize';
import { generateBreadcrumbFromParams } from '@/infrastructure/ui/utils/breadcrumbs';
import { searchSlugify } from '@/lib/utils/normalize';
import styles from './plp.module.css';

interface PLPProps {
    params: Promise<{ categoria: string[] }>;
    searchParams: Promise<{ q?: string; page?: string; sort?: string;[key: string]: string | string[] | undefined }>;
}

/**
 * Parse category path segments to get main category and subcategory
 * Examples:
 * - ['lacteos-y-huevo'] -> { main: 'lacteos-y-huevo', sub: undefined, full: 'lacteos-y-huevo' }
 * - ['lacteos-y-huevo', 'leche'] -> { main: 'lacteos-y-huevo', sub: 'leche', full: 'lacteos-y-huevo/leche' }
 * 
 * Usa searchSlugify para normalización consistente con Algolia
 */
function parseCategoryPath(segments: string[]) {
    // Next.js ya decodifica la URL, así que solo normalizar
    const sanitized = segments.map(seg => searchSlugify(seg));

    return {
        main: sanitized[0] || 'all',
        sub: sanitized[1],
        full: sanitized.join('/'),
        segments: sanitized,
    };
}

export async function generateMetadata({ params, searchParams }: PLPProps): Promise<Metadata> {
    const { categoria } = await params;
    const resolvedSearchParams = await searchParams;
    const { q = '' } = resolvedSearchParams;

    const categoryPath = parseCategoryPath(categoria);
    const sanitizedQuery = validateSearchQuery(q);

    // Parse selected facets from URL (igual que en el componente principal)
    const selectedFacets: { key: string; value: string }[] = [];
    Object.entries(resolvedSearchParams).forEach(([key, value]) => {
        if (key.startsWith('facet_') && !key.startsWith('facet_category') && typeof value === 'string') {
            const facetKey = key.replace('facet_', '');
            const values = value.split(',');
            values.forEach(v => {
                selectedFacets.push({ key: facetKey, value: v });
            });
        }
    });

    const result = await searchProductsUseCase.execute(sanitizedQuery, {
        category: categoryPath.full,
        page: 0,
        hitsPerPage: 12, // Same as main query to use cache
        facets: selectedFacets, // Include selected facets
    });

    // Generate display name based on path
    let categoryName = 'Todos los products';
    if (categoryPath.main !== 'all') {
        categoryName = categoryPath.main
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');

        if (categoryPath.sub) {
            const subName = categoryPath.sub
                .split('-')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
            categoryName = `${categoryName} - ${subName}`;
        }
    }

    return generateCategoryMetadata(categoryName, result.totalHits);
}

export default async function ProductListingPage({ params, searchParams }: PLPProps) {
    const { categoria } = await params;
    const resolvedSearchParams = await searchParams;
    const { q = '', page = '0', sort } = resolvedSearchParams;

    // Parse category path (supports subcategories)
    const categoryPath = parseCategoryPath(categoria);
    const sanitizedQuery = validateSearchQuery(q);
    const validatedPage = validatePageNumber(page);

    // Detectar si hay filtros de categoría en query params y redirigir
    const categoryFacets: { key: string; value: string }[] = [];
    Object.entries(resolvedSearchParams).forEach(([key, value]) => {
        if (key.startsWith('facet_category') && typeof value === 'string') {
            const facetKey = key.replace('facet_', '');
            const values = value.split(',');
            values.forEach(v => {
                categoryFacets.push({ key: facetKey, value: searchSlugify(v) });
            });
        }
    });

    // Si hay filtros de categoría en query params, construir nueva URL y redirigir
    if (categoryFacets.length > 0) {
        // Construir path combinando categoría actual + nuevos niveles de categoría
        const newSegments = [...categoryPath.segments];

        // Ordenar los filtros de categoría por nivel (category0, category1, etc.)
        categoryFacets.sort((a, b) => {
            const levelA = Number.parseInt(a.key.replace('category', ''));
            const levelB = Number.parseInt(b.key.replace('category', ''));
            return levelA - levelB;
        });

        // Agregar cada nivel de categoría al path
        categoryFacets.forEach(facet => {
            if (!newSegments.includes(facet.value)) {
                newSegments.push(facet.value);
            }
        });

        // Construir nueva URL
        const newPath = `/${newSegments.join('/')}/c`;

        // Preservar otros parámetros (no categoría)
        const otherParams = new URLSearchParams();
        Object.entries(resolvedSearchParams).forEach(([key, value]) => {
            if (!key.startsWith('facet_category') && typeof value === 'string') {
                otherParams.set(key, value);
            }
        });

        const queryString = otherParams.toString();
        const redirectURL = queryString ? `${newPath}?${queryString}` : newPath;

        redirect(redirectURL);
    }

    // Parse selected facets from URL (excluyendo filtros de categoría)
    const selectedFacets: { key: string; value: string }[] = [];
    Object.entries(resolvedSearchParams).forEach(([key, value]) => {
        if (key.startsWith('facet_') && !key.startsWith('facet_category') && typeof value === 'string') {
            const facetKey = key.replace('facet_', '');
            const values = value.split(',');
            values.forEach(v => {
                selectedFacets.push({ key: facetKey, value: v });
            });
        }
    });

    console.log('📋 PLP - Selected facets from URL:', selectedFacets);

    // Fetch all facets from Algolia for this category with selected filters
    const facets = await getAllFacetsUseCase.execute(categoryPath.full, selectedFacets);

    // Use the slug path directly - Algolia's category0, category1, etc. contain slugs, not names
    const categoryFilterValue = categoryPath.main === 'all' ? undefined : categoryPath.full;

    // Fetch products for the current category/subcategory
    const result = await searchProductsUseCase.execute(sanitizedQuery, {
        category: categoryFilterValue,
        page: validatedPage,
        hitsPerPage: 12,
        facets: selectedFacets,
        sort: typeof sort === 'string' ? sort : undefined,
    });

    // Mejorar legibilidad: usar variable booleana para condición negada
    const isAllCategory = categoryPath.main === 'all';

    // Generate breadcrumbs
    const breadcrumbs = generateBreadcrumbFromParams(
        !isAllCategory ? categoryPath.segments : [],
        resolvedSearchParams as Record<string, string | string[]>
    );

    const pageTitle = !isAllCategory
        ? categoryPath.segments.map(s =>
            s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
        ).join(' / ')
        : 'Todos los products';

    return (
        <main className={styles.plpContainer}>
            {/* Breadcrumb */}
            {breadcrumbs.length > 0 && (
                <Breadcrumb
                    items={[
                        { label: 'Inicio', href: '/' },
                        ...breadcrumbs.map(crumb => ({
                            label: crumb.name,
                            href: crumb.href
                        }))
                    ]}
                />
            )}

            <div className={styles.plpLayout}>
                {/* FilterSidebar */}
                <FilterSidebar
                    facets={facets}
                    currentCategory={!isAllCategory ? categoryPath.full : undefined}
                />

                <div className={styles.plpMain}>
                    <div className={styles.plpHeader}>
                        {/* ProductListTitle */}
                        <ProductListTitle title={pageTitle} />
                        <div className={styles.plpHeaderCount}>
                            {result.totalHits} {result.totalHits === 1 ? 'product' : 'products'}
                        </div>

                        <div className={styles.plpHeaderActions}>
                            <SortDropdown />
                        </div>
                    </div>

                    <LoadMoreButton
                        initialProducts={result.hits}
                        currentPage={result.page}
                        totalPages={result.totalPages}
                        totalHits={result.totalHits}
                        categoryPath={categoryPath.full}
                        searchQuery={sanitizedQuery}
                        selectedFacets={selectedFacets}
                        currentSort={typeof sort === 'string' ? sort : undefined}
                    />
                </div>
            </div>
        </main>
    );
}
