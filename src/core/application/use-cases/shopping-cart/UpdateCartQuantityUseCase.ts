import { ShoppingCartStoragePort } from '../../ports/ShoppingCartStoragePort';
import { ShoppingCart } from '../../../domain/entities/ShoppingCart';

/**
 * UpdateCartQuantityUseCase - Use case with business logic
 * Handles updating product quantity in cart
 */
export class UpdateCartQuantityUseCase {
    constructor(private readonly cartStorage: ShoppingCartStoragePort) {}

    async execute(productId: string, quantity: number): Promise<ShoppingCart> {
        // Input validation
        if (!productId || typeof productId !== 'string') {
            throw new Error('Valid product ID is required');
        }

        if (!Number.isInteger(quantity) || quantity < 0) {
            throw new Error('Quantity must be a non-negative integer');
        }

        // Get current cart
        const cart = await this.cartStorage.getCart();

        if (!cart) {
            throw new Error('Cart not found');
        }

        // Business rule: product must exist in cart
        if (!cart.hasProduct(productId)) {
            throw new Error('Product not found in cart');
        }

        // Business logic: update quantity
        // If quantity is 0, it will remove the product
        // This will throw if business rules are violated
        try {
            cart.updateProductQuantity(productId, quantity);
        } catch (error) {
            if (error instanceof Error) {
                throw new Error(`Failed to update quantity: ${error.message}`);
            }
            throw error;
        }

        // Persist updated cart
        await this.cartStorage.saveCart(cart);

        return cart;
    }
}
