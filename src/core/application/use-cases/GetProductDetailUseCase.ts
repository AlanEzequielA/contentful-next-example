import { ProductRepositoryPort } from '../ports/ProductRepositoryPort';
import { Product } from '../../domain/entities/Product';

export class GetProductDetailUseCase {
    constructor(private readonly productRepository: ProductRepositoryPort) { }

    async execute(slug: string): Promise<Product | null> {
        return this.productRepository.getProductBySlug(slug);
    }
}
