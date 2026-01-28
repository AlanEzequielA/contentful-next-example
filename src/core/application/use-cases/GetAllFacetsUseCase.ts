import { ProductRepositoryPort, Facet } from '../ports/ProductRepositoryPort';
import { SelectedFacet } from '../../domain/catalog/SearchFilters';

export class GetAllFacetsUseCase {
    constructor(private productRepository: ProductRepositoryPort) {}

    async execute(categoryPath?: string, selectedFacets?: SelectedFacet[]): Promise<Facet[]> {
        return this.productRepository.getAllFacets(categoryPath, selectedFacets);
    }
}
