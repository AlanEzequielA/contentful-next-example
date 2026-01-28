import { ShoppingCartStoragePort } from '../../ports/ShoppingCartStoragePort';
import { ShoppingCart } from '../../../domain/entities/ShoppingCart';
import { Product } from '../../../domain/entities/Product';

/**
 * AddToCartUseCase - Use case with business logic
 * Handles adding products to cart with validation and business rules
 */
export class AddToCartUseCase {
    constructor(private readonly cartStorage: ShoppingCartStoragePort) {}

    async execute(product: Product, quantity: number): Promise<ShoppingCart> {
        // Input validation
        if (!product) {
            throw new Error('Product is required');
        }

        if (!product.id) {
            throw new Error('Product must have an ID');
        }

        // Business rule: validate quantity
        if (!Number.isInteger(quantity) || quantity <= 0) {
            throw new Error('Quantity must be a positive integer');
        }

        // Business rule: reasonable maximum per operation
        if (quantity > 20) {
            throw new Error('Cannot add more than 20 items at once');
        }

        // Get current cart or create new one
        let cart = await this.cartStorage.getCart();
        
        if (!cart) {
            cart = ShoppingCart.createEmpty();
        }

        // Business logic: add product to cart
        // This will throw if business rules are violated (max items, max quantity per product, etc.)
        try {
            cart.addProduct(product, quantity);
        } catch (error) {
            // Re-throw with more context
            if (error instanceof Error) {
                throw new Error(`Failed to add product to cart: ${error.message}`);
            }
            throw error;
        }

        // Persist updated cart
        await this.cartStorage.saveCart(cart);

        return cart;
    }
}
