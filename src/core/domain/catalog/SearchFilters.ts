export interface SelectedFacet {
    key: string;
    value: string;
}

export interface SearchFilters {
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    page?: number;
    hitsPerPage?: number;
    facets?: SelectedFacet[];
    sort?: string;
}
