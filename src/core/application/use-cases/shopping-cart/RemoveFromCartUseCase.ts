import { ShoppingCartStoragePort } from '../../ports/ShoppingCartStoragePort';
import { ShoppingCart } from '../../../domain/entities/ShoppingCart';

/**
 * RemoveFromCartUseCase - Use case with business logic
 * Handles removing products from cart
 */
export class RemoveFromCartUseCase {
    constructor(private readonly cartStorage: ShoppingCartStoragePort) {}

    async execute(productId: string): Promise<ShoppingCart> {
        // Input validation
        if (!productId || typeof productId !== 'string') {
            throw new Error('Valid product ID is required');
        }

        // Get current cart
        const cart = await this.cartStorage.getCart();

        if (!cart) {
            throw new Error('Cart not found');
        }

        // Business rule: Cannot remove from empty cart
        if (cart.isEmpty()) {
            throw new Error('Cannot remove items from an empty cart');
        }

        // Business logic: remove product
        // This will throw if product is not found
        try {
            cart.removeProduct(productId);
        } catch (error) {
            if (error instanceof Error) {
                throw new Error(`Failed to remove product: ${error.message}`);
            }
            throw error;
        }

        // Persist updated cart
        await this.cartStorage.saveCart(cart);

        return cart;
    }
}
