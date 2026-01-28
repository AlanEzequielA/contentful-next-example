import { Product } from '../entities/Product';

export interface SearchResult {
    hits: Product[];
    totalHits: number;
    page: number;
    totalPages: number;
}
