import { ShoppingCartStoragePort } from '../../core/application/ports/ShoppingCartStoragePort';
import { ShoppingCart } from '../../core/domain/entities/ShoppingCart';
import { ShoppingCartItem } from '../../core/domain/entities/ShoppingCartItem';
import { createMoney } from '../../core/domain/value-objects/Money';

const CART_STORAGE_KEY = 'ecommerce_cart';

/**
 * LocalStorageCartAdapter - Infrastructure adapter for cart persistence
 * Only handles storage operations, no business logic
 */
export class LocalStorageCartAdapter implements ShoppingCartStoragePort {
    async getCart(): Promise<ShoppingCart | null> {
        if (typeof window === 'undefined') {
            return null;
        }

        const storedCart = localStorage.getItem(CART_STORAGE_KEY);
        if (!storedCart) {
            return null;
        }

        try {
            const parsed = JSON.parse(storedCart);
            
            // Reconstruct ShoppingCartItem instances
            const items = parsed.items.map((item: any) => 
                ShoppingCartItem.create(item.product, item.quantity)
            );
            
            // Restore ShoppingCart from stored data
            return ShoppingCart.restore(
                items,
                parsed.total,
                parsed.totalItems
            );
        } catch (error) {
            console.error('Failed to parse cart from storage:', error);
            return null;
        }
    }

    async saveCart(cart: ShoppingCart): Promise<void> {
        if (typeof window === 'undefined') {
            return;
        }

        try {
            const serialized = JSON.stringify(cart.toJSON());
            localStorage.setItem(CART_STORAGE_KEY, serialized);
        } catch (error) {
            console.error('Failed to save cart to storage:', error);
            throw new Error('Failed to persist cart');
        }
    }

    async clearCart(): Promise<void> {
        if (typeof window === 'undefined') {
            return;
        }

        try {
            localStorage.removeItem(CART_STORAGE_KEY);
        } catch (error) {
            console.error('Failed to clear cart from storage:', error);
            throw new Error('Failed to clear cart');
        }
    }
}

