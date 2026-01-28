import { ShoppingCart } from '../../domain/entities/ShoppingCart';

/**
 * ShoppingCartStoragePort - Port for cart persistence
 * Only handles storage, no business logic
 */
export interface ShoppingCartStoragePort {
    /**
     * Retrieve the cart from storage
     * Returns null if no cart exists
     */
    getCart(): Promise<ShoppingCart | null>;

    /**
     * Save the cart to storage
     */
    saveCart(cart: ShoppingCart): Promise<void>;

    /**
     * Clear/delete the cart from storage
     */
    clearCart(): Promise<void>;
}
