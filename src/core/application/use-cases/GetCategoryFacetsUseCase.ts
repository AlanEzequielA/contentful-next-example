import { ProductRepositoryPort, CategoryFacet } from '../ports/ProductRepositoryPort';

export class GetCategoryFacetsUseCase {
    constructor(private readonly productRepository: ProductRepositoryPort) { }

    async execute(categorySlug?: string): Promise<CategoryFacet[]> {
        return this.productRepository.getCategoryFacets(categorySlug);
    }
}
