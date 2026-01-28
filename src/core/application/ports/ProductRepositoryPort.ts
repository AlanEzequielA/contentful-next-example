import { Product } from '../../domain/entities/Product';
import { SearchFilters, SelectedFacet } from '../../domain/catalog/SearchFilters';
import { SearchResult } from '../../domain/catalog/SearchResult';

export interface CategoryFacet {
    value: string;
    label: string;
    count: number;
    subcategories?: CategoryFacet[];
}

export interface FacetValue {
    value: string;
    label: string;
    count: number;
    selected?: boolean;
}

export interface Facet {
    key: string;
    name: string;
    values: FacetValue[];
    type: 'TEXT' | 'NUMBER' | 'BOOLEAN';
}

export interface ProductRepositoryPort {
    searchProducts(query: string, filters?: SearchFilters): Promise<SearchResult>;
    getProductBySlug(slug: string): Promise<Product | null>;
    getCategoryFacets(categorySlug?: string): Promise<CategoryFacet[]>;
    getAllFacets(categoryPath?: string, selectedFacets?: SelectedFacet[]): Promise<Facet[]>;
}
