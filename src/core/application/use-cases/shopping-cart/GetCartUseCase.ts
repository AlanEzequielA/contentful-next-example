import { ShoppingCartStoragePort } from '../../ports/ShoppingCartStoragePort';
import { ShoppingCart } from '../../../domain/entities/ShoppingCart';

/**
 * GetCartUseCase - Use case to retrieve cart
 * Returns empty cart if none exists
 */
export class GetCartUseCase {
    constructor(private readonly cartStorage: ShoppingCartStoragePort) {}

    async execute(): Promise<ShoppingCart> {
        const cart = await this.cartStorage.getCart();

        // Business rule: always return a valid cart (create empty if none exists)
        if (!cart) {
            return ShoppingCart.createEmpty();
        }

        return cart;
    }
}
