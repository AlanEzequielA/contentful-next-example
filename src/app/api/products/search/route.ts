import { NextRequest, NextResponse } from 'next/server';
import { searchProductsUseCase } from '../../../../infrastructure/di/container';
import { validateSearchQuery, validatePageNumber } from '../../../../lib/validation/sanitize';

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const q = searchParams.get('q') || '';
        const page = searchParams.get('page') || '0';
        const category = searchParams.get('category') || undefined;
        
        const sanitizedQuery = validateSearchQuery(q);
        const validatedPage = validatePageNumber(page);

        // Parse selected facets from URL
        const selectedFacets: { key: string; value: string }[] = [];
        searchParams.forEach((value, key) => {
            if (key.startsWith('facet_') && !key.startsWith('facet_category')) {
                const facetKey = key.replace('facet_', '');
                const values = value.split(',');
                values.forEach(v => {
                    selectedFacets.push({ key: facetKey, value: v });
                });
            }
        });

        const result = await searchProductsUseCase.execute(sanitizedQuery, {
            category,
            page: validatedPage,
            hitsPerPage: 12,
            facets: selectedFacets,
        });

        return NextResponse.json(result);
    } catch (error) {
        console.error('Error in search API:', error);
        return NextResponse.json(
            { error: 'Failed to search products' },
            { status: 500 }
        );
    }
}
