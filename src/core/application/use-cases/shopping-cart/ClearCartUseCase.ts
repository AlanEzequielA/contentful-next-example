import { ShoppingCartStoragePort } from '../../ports/ShoppingCartStoragePort';
import { ShoppingCart } from '../../../domain/entities/ShoppingCart';

/**
 * ClearCartUseCase - Use case to clear cart
 * Useful for checkout completion or cart reset
 */
export class ClearCartUseCase {
    constructor(private readonly cartStorage: ShoppingCartStoragePort) {}

    async execute(): Promise<ShoppingCart> {
        // Clear storage
        await this.cartStorage.clearCart();

        // Return empty cart
        return ShoppingCart.createEmpty();
    }
}
