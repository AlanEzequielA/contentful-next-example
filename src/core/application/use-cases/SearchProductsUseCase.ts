import { ProductRepositoryPort } from '../ports/ProductRepositoryPort';
import { SearchFilters } from '../../domain/catalog/SearchFilters';
import { SearchResult } from '../../domain/catalog/SearchResult';

export class SearchProductsUseCase {
    constructor(private readonly productRepository: ProductRepositoryPort) { }

    async execute(query: string, filters?: SearchFilters): Promise<SearchResult> {
        return this.productRepository.searchProducts(query, filters);
    }
}
